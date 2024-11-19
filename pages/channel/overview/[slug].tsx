import { getNostrKV } from "client/nostr";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import Carousel from 'react-multi-carousel';
import "react-multi-carousel/lib/styles.css";
import { ArrowLeftIcon, MagnifyingGlassIcon, PlusCircleIcon, BookmarkIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import ChannelCarouselGrid from 'components/channel-carousel-grid';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { LuPlus, LuTv } from "react-icons/lu";
import BottomNav from 'components/nav/BottomNav';
import { useRouter } from "next/router";
import { useEffect, useState, Fragment } from "react";
import axios from "axios";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import MyChatsReplyList from "components/my-chats-reply-list";
import { fetchPost } from "client";
import ChannelOverviewMemberList from "components/channel-overview-member-list";
import ChannelOverviewLicenseList from "components/channel-overview-license-list";
import { CHANNEL_CREATE_ROUTE, CHANNEL_MYCHANNELS_ROUTE } from "const";
import Link from "next/link";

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

const data = [
    {
      name: '1 Aug',
      price: '1000',
    },
    {
      name: '2 Aug',
      price: 3000,
    },
    {
      name: '3 Aug',
      price: 2000,
    },
    {
      name: '4 Aug',
      price: 2780,
    },
    {
      name: '5 Aug',
      price: 1890,
    },
    {
      name: '6 Aug',
      price: 2390,
    },
    {
      name: '7 Aug',
      price: 3490,
    },
];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            // <div className="custom-tooltip">
                <p className="text-purpple border-2 border-purpple px-2 py-1 rounded-2xl">{`${label} : ${payload[0].value}`}</p>
               // <p className="intro">{getIntroOfPage(label)}</p>
               // <p className="desc">Anything you want can be displayed here.</p>
            //</div>
        );
    }
  
    return null;
}

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    // let id = ''
    // if ( context.query.id ) {
    //   id = context.query.id as string
    //   console.log('in redirect redirectTo ' + id)
    // }
    
    let multisigAddress = slug
    let nostr = await getNostrKV(slug)
    // if (!nostr) {
    //     return { props: { multisigAddress, nostr: null } };
    // }
    //console.log('in overview ' + JSON.stringify(nostr))
    return { props: { multisigAddress, nostr: nostr } };
}

const tabs = [
    {id: 0, name: 'Members'},
    {id: 1, name: 'Licenses'},
]

export default withZkLoginSessionRequired( ({ session, multisigAddress, nostr} : {session: any, multisigAddress: string, nostr: any}) => {
    const {localSession, user} = session
    const [items, setItems] = useState([])
    const [members, setMembers] = useState([])
    const [licenses, setLicenses] = useState([])
    const [loading, setLoading] = useState(true);
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const getData = async () => {
          //console.log('in my transaction ' + currentPage)
          //await fetchPost('/api/channel/mychannels', { pubkey: nostr.pub,  currentPage: 1, pageSize: 5 })
            axios
              .post('/api/channel/mychannels', { multisigAddress: multisigAddress,  currentPage: 1, pageSize: 5 })
              .then((res: any) =>{
                //console.log(res.data.channels)
                setItems(res.data.channels)
              })
              .catch((err: any) => console.log(err))
            // axios
            //   .post('/api/member/numbersbyday', { pubkey: keys!.pub})
            //   .then((res) =>{
                
            //     setMembers(res.data.members)
            //   })
            //   .catch((err) => console.log(err))
            // axios
            //   .post('/api/licens/numbersbyday', { pubkey: keys!.pub,  currentPage: 1, pageSize: 5 })
            //   .then((res) =>{
            //     setItems(res.data.channels)
            //   })
            //   .catch((err) => console.log(err))
        }
        getData();
        setLoading(false)
      }, [nostr.pubkey]);

    const router = useRouter()
    return (
        <div>
            <div className="bg-white w-screen h-auto">
                <div className="grid grid-cols-3 p-2">
                    <div className="text-white text-sm font-bold font-default leading-snug">
                        {/* <ArrowLeftIcon className="w-6 h-6"/> */}
                    </div>
                    <div className="flex justify-center">
                        <div className="text-sky text-lg font-bold font-default leading-snug">My Channels</div>
                    </div>
                    <div className="flex justify-end gap-x-2">
                        <MagnifyingGlassIcon className="w-6 h-6 text-sky"/>
                        <LuPlus  onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}`)} className="w-6 h-6 text-sky"/>  
                    </div>
                </div>
                <div className="px-10 w-screen">
                    <button onClick={() => router.push('/channel/explore')} className="bg-sky py-2 w-full rounded-xl my-4 text-white text-base font-bold font-default">
                        <div className="flex justify-center items-center gap-x-2">
                            Explore Channels
                            <LuTv className="w-5 h-5 text-white"/>
                        </div>
                    </button>
                </div>
                {items && items.length > 0 ? 
                <div className='pb-8 relative px-2 w-screen h-80 bg-yellow'>
                    <div onClick={() => router.push('/channel/mychannels')} className="flex justify-end items-center gap-x-1 pt-4">
                        <Link href={CHANNEL_MYCHANNELS_ROUTE} className="text-sky text-base font-default">View All</Link>
                        <div className="text-sky w-4 h-4"><ChevronRightIcon/></div>
                    </div>
                    <Carousel responsive={responsive} renderDotsOutside={true} 
                        showDots={true} swipeable
                        itemClass="">
                        {items && items.length > 0 && items.map((i: any) => (
                            <ChannelCarouselGrid key={i.id} nostr={nostr} multisigAddress={multisigAddress} channel={i}/>
                        ))}
                    </Carousel>
                </div>
                : 
                <div className='pb-8 relative px-2 w-screen mt-2 h-48 bg-yellow'>
                    <div className="flex flex-col justify-center items-center h-full">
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
                </div>}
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
                                <div className="flex flex-col h-auto px-2 overflow-auto">
                                    <ChannelOverviewMemberList multisigAddress={multisigAddress}/>
                                </div>)
                            }
                            {tab.id == 1 && (
                                <div className="flex flex-col h-auto px-2 overflow-auto">
                                    <ChannelOverviewLicenseList multisigAddress={multisigAddress}/>
                                </div>
                            )}
                        </TabPanel>
                    ))}
                </TabPanels>
            </TabGroup>
            <BottomNav index={2} user={null}/>
        </div>
    )
})