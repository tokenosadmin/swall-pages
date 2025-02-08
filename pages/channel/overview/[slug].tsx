import { getNostrKV } from "client/nostr";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
// import Carousel from 'react-multi-carousel';
import "react-multi-carousel/lib/styles.css";
import { ArrowLeftIcon, MagnifyingGlassIcon, PlusCircleIcon, BookmarkIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import ChannelCarouselGrid from 'components/channel-carousel-grid';
import { LuPlus, LuTv } from "react-icons/lu";
import BottomNav from 'components/nav/BottomNav';
import { useRouter } from "next/router";
import { useEffect, useState, Fragment } from "react";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import { fetchPost } from "client";
import ChannelOverviewMemberList from "components/channel-overview-member-list";
import ChannelOverviewLicenseList from "components/channel-overview-license-list";
import { CHANNEL_CREATE_ROUTE, CHANNEL_EXPLORE_API_ROUTE, CHANNEL_EXPLORE_ROUTE, CHANNEL_GET_ALL_API_ROUTE, CHANNEL_MYCHANNELS_API_ROUTE, CHANNEL_MYCHANNELS_ROUTE, CHANNEL_OVERVIEW_ROUTE, CHECK_CREATOR_ROLE_API_ROUTE, CHECK_MEMBER_ROLE_API_ROUTE } from "const";
import Link from "next/link";
import Loading from "components/loading";
import ExploreChannelsList from "components/explore-channels-list";
import axios from "axios";
import MyChannelsList from "components/my-channels-list";
import IconButton from "~/components/ui/icon-button";
import ChannelCreatedDrawer from "~/components/channel-created-drawer";
import { Card, CardContent } from "~/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "~/components/ui/carousel"

const responsive = {
    mobile: {
        breakpoint: { max: 464, min: 0 },
        items: 1,
        partialVisibilityGutter: 100
    },
    desktop: {
        breakpoint: { max: 3000, min: 1024 },
        items: 3
    },
}


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    let myAddress = slug
    //console.log('in channel overview ' + myAddress)
    return { props: { myAddress } };
}

const tabs = [
    {id: 0, name: 'Members'},
    {id: 1, name: 'Licenses'},
]

const channelTabs = [
    {id: 0, name: 'My Channels'},
    {id: 1, name: 'Explore Channels'},
]

export default withZkLoginSessionRequired( ({ session, myAddress } : {session: any, myAddress: string}) => {
    const {localSession, user} = session
    const [myItems, setMyItems] = useState([])
    const [createTotal, setCreateTotal] = useState(0)
    const [exploreItems, setExploreItems] = useState([])
    const [members, setMembers] = useState([])
    const [licenses, setLicenses] = useState([])
    const [myLoading, setMyLoading] = useState(true);
    const [exploreLoading, setExploreLoading] = useState(true);
    const [activeIndex, setActiveIndex] = useState(0);
    const [channelActiveIndex, setChannelActiveIndex] = useState(0);
    const [myChannel, setMyChannel] = useState(false)
    const [createdOpen, setCreatedOpen] = useState(false)
    const router = useRouter()

    useEffect(() => {
        const getData = async () => {
            try {
                let items = await fetchPost(CHANNEL_MYCHANNELS_API_ROUTE, { myAddress: myAddress,  currentPage: 1, pageSize: 5 })
                if (items) {
                    setMyItems(items)
                }
                let result = await fetchPost(CHANNEL_GET_ALL_API_ROUTE, { myAddress: myAddress })
                //console.log('result ', result.count)
                setCreateTotal(result.count)
            } catch(err) {
                console.log(err)
            } finally {
                setMyLoading(false)
            }
        }
        getData();
    }, [myAddress]);

    useEffect(() => {
        const getData = async () => {
          //console.log('in my transaction ' + currentPage)
            axios
              .post(CHANNEL_EXPLORE_API_ROUTE, { myAddress: myAddress,  currentPage: 1, pageSize: 5 })
              .then((res) => {
                // if (res.data.length === 0) {
                //   setHasMore(false);
                // }  else {
                //     setChannels(res.data.channels);
                // }
                setExploreItems(res.data)
              })
              .catch((err) => console.log(err))
              .finally ( () => {
                setExploreLoading(false)
              })   
        }
        getData();
    }, [myAddress]);

    if (myLoading || exploreLoading) {
        return <Loading text="Loading channels..." />
    }
    
    return (
        <div>
            <div className="bg-white w-screen h-auto">
                <div className="grid grid-cols-5 p-2">
                    <div className="text-white text-sm font-bold font-default leading-snug col-span-1">
                        {/* <ArrowLeftIcon className="w-6 h-6"/> */}
                    </div>
                    <div className="flex justify-center col-span-3">
                        <div className="text-sky text-lg font-bold font-default leading-snug">
                            {channelActiveIndex == 0 && 'My Channels'}
                            {channelActiveIndex == 1 && 'Explore Channels'}
                        </div>
                    </div>
                    <div className="flex justify-end gap-x-2 col-span-1">
                        <MagnifyingGlassIcon className="w-6 h-6 text-sky hover:text-sky/80"/>
                        <LuPlus  onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}`)} className="w-6 h-6 text-sky hover:text-sky/50"/>  
                    </div>
                </div>
                <TabGroup defaultIndex={channelActiveIndex}>
                    <div className="w-full px-2">
                        <TabList className='grid grid-cols-2 bg-gray-200 mt-4 w-full rounded-lg'>
                            {channelTabs.map((tab) => (
                            <Tab as={Fragment} key={tab.id}>
                                {({ selected }) =>                         
                                    <button className={ selected ? 'bg-sky text-white text-sm font-bold focus:outline-none px-4 py-1 rounded-lg' 
                                        : ' text-zinc-500 text-sm font-bold focus:outline-none px-4 py-1 leading-relaxed' }
                                        onClick={() => {
                                            if (tab.id == 0) {  
                                                setMyChannel(false)
                                            }
                                            setChannelActiveIndex(tab.id)
                                        }}
                                    >
                                    {tab.name}
                                    </button>
                                }
                            </Tab>
                            ))}
                        </TabList>
                    </div>
                    <TabPanels className='pt-2'>
                        {tabs.map((tab) => (
                            <TabPanel key={tab.id}>
                                {tab.id == 0 && (
                                <>
                                    {!myChannel && <div className="flex flex-col h-auto overflow-scroll pb-20">
                                        {myItems && myItems.length > 0 ? 
                                            <div className='pb-8 relative px-2 w-screen h-[325px] bg-yellow'>
                                                {myItems && myItems.length > 1 && <div
                                                className="flex justify-between items-center py-1">
                                                    <div>
                                                        <div className="text-base font-bold font-default text-violet-950">Recent</div>
                                                    </div>
                                                    <div className="flex items-center gap-x-1">
                                                        <div onClick={() => setMyChannel(true)} className="text-sky hover:text-sky/80 text-base font-default cursor-pointer">View All</div>
                                                        <div className="text-sky hover:text-sky/50 w-4 h-4"><ChevronRightIcon/></div>
                                                    </div>
                                                </div>}
                                                <div className="py-4">
                                                    {/* <Carousel responsive={responsive} renderDotsOutside={true}
                                                        showDots={true} swipeable
                                                        itemClass="">
                                                        {myItems && myItems.length > 0 && myItems.map((i: any) => (
                                                            <ChannelCarouselGrid key={i.id} myAddress={myAddress} channel={i}/>
                                                        ))}
                                                    </Carousel>  */}
                                                    <Carousel className="">
                                                        <CarouselContent className="">
                                                            {myItems && myItems.length > 0 && myItems.map((i: any, index) => (
                                                            <CarouselItem key={index} className="basis-2/3 h-56">
                                                                <div className="p-1">
                                                                <Card className="rounded-2xl">
                                                                    <CardContent className="flex aspect-square items-center justify-center">
                                                                    {/* <span className="text-4xl font-semibold">{index + 1}</span> */}
                                                                        <ChannelCarouselGrid key={i.id} myAddress={myAddress} channel={i}/>
                                                                    </CardContent>
                                                                </Card>
                                                                </div>
                                                            </CarouselItem>
                                                            ))}
                                                        </CarouselContent>
                                                        <CarouselDots className="mt-4" />
                                                    </Carousel>
                                                </div>
                                            </div>
                                            : 
                                            <div className='py-8 relative px-2 w-screen mt-2 bg-yellow'>
                                                <div className="flex flex-col justify-center items-center h-full">
                                                    <div className='text-center text-violet-950 text-base font-bold font-default'>No channels yet...</div>
                                                    <div className='text-violet-950 text-base font-normal font-default px-8 text-center'>Create a channel to share memes and chat with the community.</div>
                                                    <div className='flex justify-center px-4 mt-4'>
                                                        <button onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}/${myAddress}`)} className='flex flex-col justify-center items-center'>
                                                            <IconButton onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}/${myAddress}`)}>
                                                                <LuTv className="w-6 h-6 text-white"/>
                                                            </IconButton>
                                                            <div className='text-sky font-normal font-default text-sm'>Add a Channel</div>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        }
                                        <div className="bg-zinc-500/20 rounded-lg mx-2 px-4 py-2 mt-4">
                                            <div className="flex justify-between items-center">
                                                <div className="text-violet-950 text-sm font-normal font-default">
                                                    Total Channels Owned
                                                </div>
                                                <div className="text-violet-950 text-sm font-normal font-default">
                                                    {createTotal > 0 ? <span className="text-sky font-bold underline" onClick={() => setCreatedOpen(true)}>{createTotal}</span> : 0}
                                                </div>
                                            </div>
                                            <ChannelCreatedDrawer createdOpen={createdOpen} onCreatedOpenChange={setCreatedOpen} myAddress={myAddress}/>
                                        </div>
                                        <TabGroup defaultIndex={activeIndex}>
                                            <div className="w-full px-2">
                                                <TabList className='grid grid-cols-2 bg-gray-200 mt-4 w-full rounded-lg'>
                                                    {tabs.map((tab) => (
                                                    <Tab as={Fragment} key={tab.id}>
                                                        {({ selected }) =>                         
                                                            <button className={ selected ? 'bg-sky text-white text-sm font-bold focus:outline-none px-4 py-1 rounded-lg' 
                                                                : ' text-zinc-500 text-sm font-bold focus:outline-none px-4 py-1 leading-relaxed' }
                                                                onClick={() => {
                                                                    setActiveIndex(tab.id)
                                                                }}
                                                            >
                                                            {tab.name}
                                                            </button>
                                                        }
                                                    </Tab>
                                                    ))}
                                                </TabList>
                                            </div>
                                            <TabPanels className='pt-2'>
                                                {tabs.map((tab) => (
                                                    <TabPanel key={tab.id}>
                                                        {tab.id == 0 && (
                                                            <div className="flex flex-col h-auto overflow-auto">
                                                                <ChannelOverviewMemberList myAddress={myAddress}/>
                                                            </div>)
                                                        }
                                                        {tab.id == 1 && (
                                                            <div className="flex flex-col h-auto px-2 overflow-auto">
                                                                <ChannelOverviewLicenseList myAddress={myAddress}/>
                                                            </div>
                                                        )}
                                                    </TabPanel>
                                                ))}
                                            </TabPanels>
                                        </TabGroup>
                                    </div>}
                                    {myChannel && <div className="pb-20">
                                        <MyChannelsList myAddress={myAddress}/>
                                    </div>}
                                </>)
                                }
                                {tab.id == 1 && (
                                    <div className="flex flex-col h-auto px-2 overflow-auto pb-20">
                                        {exploreItems && exploreItems.length > 0 ? 
                                            <div className='pb-8 relative px-2 w-screen h-[340px] bg-yellow'>
                                                <div
                                                className="flex justify-between items-center py-1">
                                                    <div>
                                                        <div className="text-base font-bold font-default text-violet-950">Recent</div>
                                                    </div>
                                                    {/* <div className="flex items-center gap-x-1">
                                                        <div onClick={() => setMyChannel(true)} className="text-sky hover:text-sky/80 text-base font-default cursor-pointer">View All</div>
                                                        <div className="text-sky hover:text-sky/50 w-4 h-4"><ChevronRightIcon/></div>
                                                    </div> */}
                                                </div>
                                                <div className="py-4">
                                                    {/* <Carousel responsive={responsive} renderDotsOutside={true}
                                                        showDots={true} swipeable
                                                        itemClass="">
                                                        {exploreItems && exploreItems.length > 0 && exploreItems.map((i: any) => (
                                                            <ChannelCarouselGrid key={i.id} myAddress={myAddress} channel={i}/>
                                                        ))}
                                                    </Carousel> */}
                                                    <Carousel className="">
                                                        <CarouselContent className="">
                                                            {exploreItems && exploreItems.length > 0 && exploreItems.map((i: any, index) => (
                                                            <CarouselItem key={index} className="basis-2/3 h-56">
                                                                <div className="p-1">
                                                                <Card className="rounded-2xl">
                                                                    <CardContent className="flex aspect-square items-center justify-center">
                                                                    {/* <span className="text-4xl font-semibold">{index + 1}</span> */}
                                                                        <ChannelCarouselGrid key={i.id} myAddress={myAddress} channel={i}/>
                                                                    </CardContent>
                                                                </Card>
                                                                </div>
                                                            </CarouselItem>
                                                            ))}
                                                        </CarouselContent>
                                                        <CarouselDots className="mt-4" />
                                                    </Carousel>
                                                </div>
                                            </div>
                                            : 
                                            <div className='pb-8 relative px-2 w-screen mt-2 bg-yellow'>
                                                <div className="flex flex-col justify-center items-center h-full py-10">
                                                    <div className='text-center text-violet-950 text-base font-bold font-default'>No channels yet...</div>
                                                    <div className='text-violet-950 text-base font-normal font-default px-8 text-center'>Create a channel to share memes and chat with the community.</div>
                                                    <div className='flex justify-center px-4 mt-4'>
                                                        <button onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}`)} className='flex flex-col justify-center items-center'>
                                                            <div className="bg-sky rounded-full w-10 h-10 flex justify-center items-center">
                                                                <LuTv className="w-6 h-6 text-white"/>
                                                            </div>
                                                            <div className='text-sky font-normal font-default text-sm'>Add a Channel</div>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        }
                                        <div className='text-purpple text-sm font-bold font-default p-2'>All Channels</div>
                                        <div className='pb-20'>
                                            <ExploreChannelsList myAddress={myAddress}/>
                                        </div>
                                    </div>)}
                            </TabPanel>
                        ))}
                    </TabPanels>
                </TabGroup>
            </div>
            <BottomNav index={2} user={null}/>
        </div>
    )
})