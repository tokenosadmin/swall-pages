import React,{ Fragment, useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { fetchPost, getChannelKV, getProfileKV } from "client";
import { truncateMiddle } from "utils/truncate";
import * as Progress from '@radix-ui/react-progress';
import * as Dialog from '@radix-ui/react-dialog';
import * as Toast from '@radix-ui/react-toast';
import { getNostrKV } from "client/nostr";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { ArrowLeftIcon, ArrowRightIcon, BookmarkIcon, ChatBubbleLeftEllipsisIcon, ChevronRightIcon, 
    KeyIcon, PlusCircleIcon, QrCodeIcon, ShareIcon, UserMinusIcon, UserPlusIcon, ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import { GetServerSideProps } from "next"
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import { useRouter } from "next/router";
import { useAtom } from "jotai";
import { ravenAtom } from "atoms";
import MyChannelsGallery from "components/channels-gallery";
import MyPostsGallery from "components/posts-gallery";
import BottomNav from "components/nav/BottomNav";
import { CONTACT_UNFOLLOW_API_ROUTE, MULTISIG_RETRIEVE_KV_ROUTE } from "const";
import { CONTACT_GET_FOLLOWING_LIST_API_ROUTE } from "const";
import axios from "axios";

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let multisigAddress = slug
    let nostr = await getNostrKV(slug)
    if (!nostr) {
       //redir
    }
    let channel_id = ''
    if ( context.query.channel_id ) {
        channel_id = context.query.channel_id as string
        console.log('in channel details ' + channel_id)
    }
    let channel = await getChannelKV(multisigAddress, channel_id)
    let profile = await getProfileKV(multisigAddress, nostr.pub)
    let checkRoleRes = await fetchPost('/api/auth/check', { pubkey: nostr?.pubkey, channel_event_id: channel?.event_id })
    let checkRole = {
        isCreator: checkRoleRes?.isCreator || false ,
        isLicenseHolder: checkRoleRes?.isLicenseHolder || false,
        isMember: checkRoleRes?.isMember || false
    }

    return { props: { multisigAddress, nostr: nostr, channel: channel, 
        profile: profile, checkRole: checkRole } };
}

const tabs = [
    {id: 0, name: 'About Channel'},
    // {id: 2, name: 'Assets', component: <MyAssets/>, url: '/profile/asset'},
    {id: 1, name: 'Creator Bio'},
    {id: 2, name: 'Boost Channel'}
]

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

export default withZkLoginSessionRequired( ({session, multisigAddress, nostr, channel, profile, checkRole} 
    : {session: any, multisigAddress: string, nostr: any, channel: any, profile: any, checkRole: any}) => {
        const router = useRouter()
        let { isCreator, isLicenseHolder, isMember } = checkRole
        const [activeIndex, setActiveIndex] = useState(0)
        const [progress, setProgress] = React.useState(13)
        const [memberTotal, setMemberTotal] = useState(0)
        const [licenseTotal, setLicenseTotal] = useState(0)
        const [pubCopy, setPubCopy] = useState(false)
        const [loading, setLoading] = useState(true)
        const [open, setOpen] = useState(false)
        const [licensePrices, setLicensePrices] = useState<any[]>([])
        const [raven] = useAtom(ravenAtom);
        const [following, setFollowing] = useState(false)
        const [follower_address, setFollowerAddress] = useState<string>('')
        const [follower_profile, setFollowerProfile] = useState<any>(null)
        const [contact, setContact] = useState<any>(null)

        let pub = ''

        // useEffect(() => {
        //     //console.log('in contact details' + swall)
        //     axios.post(`${MULTISIG_RETRIEVE_KV_ROUTE}`, {
        //         wallet: user.wallet
        //     }).then((res: any) => {
        //         console.log(res.data)
        //         setFollowerAddress(res.data)
        //         axios.post(`${PROFILE_RETRIEVE_KV_API_ROUTE}`, {
        //             multisig: res.data
        //         }).then((res: any) => {
        //             console.log(res.data)
        //             setFollowerProfile(res.data)
        //         })
        //     })
        // }, [])

        const onExit = async () => {
            let members = await fetch('/api/member/upsert', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    },
                body: JSON.stringify({
                    pubkey: nostr.pubkey,
                    ckb_address: multisigAddress,
                    channel_event_id: channel.event_id,
                    status: 'INACTIVE',
                    updated_at: new Date()
                }),
            })
            let m = await members.json()
            window.location.href = `/channel/${channel.event_id}`
        }
    
        const onJoin = async () => {
            let members = await fetch('/api/member/upsert', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    },
                body: JSON.stringify({
                    pubkey: nostr.pubkey,
                    ckb_address: multisigAddress,
                    channel_event_id: channel.event_id,
                    status: 'ACTIVE',
                    created_at: new Date(),
                    updated_at: new Date()
                }),
            })
            let m = await members.json()
            window.location.href = `/channel/${channel.event_id}`
        }
    
        const handlePubCopyClick = () => {
            navigator.clipboard.writeText(pub) // Write text to clipboard
              .then(() => {
                //console.log("Text copied to clipboard:", address);
                setPubCopy(true);
              })
              .catch(err => {
                console.error("Failed to copy text: ", err);
                setPubCopy(false)
                // alert("Failed to copy text. Please try again.");
              });
        };
    
        const handleUnfollow = async () => {
            console.log(JSON.stringify(contact))
            let event = await raven?.deleteEvents([contact!.event_id]);
            let members = await fetch('/api/contact/upsert', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    },
                body: JSON.stringify({
                    pubkey:  profile.pubkey,
                    follower_pubkey: nostr.pubkey,
                    event_id: contact!.event_id,
                    new_event_id: event?.id,
                    status: 'INACTIVE',
                    created_at: contact!.created_at,
                    updated_at: new Date()
                }),
            })
            let m = await members.json()
            setFollowing(false)
        }

        // const handleUnFollowClick = async () => {
        //     console.log('in handle unfollow click')
        //     // get follower list
        //     let following_list = await fetchPost(`${CONTACT_GET_FOLLOWING_LIST_API_ROUTE}`, {
        //         multisigAddress: following_address
        //     })

        //     console.log(following_list)
        //     let tags = following_list.filter((item: any) => item !== following_profile.pubkey)

        //     // create follow event
        //     let event = await raven?.follow(tags)

        //     // insert into contact table
        //     let contact = {
        //         following_multisig_address: following_address,
        //         following_pubkey: following_profile.pubkey,
        //         follower_pubkey: follower_profile.pubkey,
        //         follower_multisig_address: follower_address,
        //         follower_current_address: user.wallet,
        //         event_id: event?.id,
        //         status: 'INACTIVE',
        //         updated_at: new Date()  
        //     }
        //     let contactRes = await fetchPost(`${CONTACT_UNFOLLOW_API_ROUTE}`, contact)
        //     console.log(contactRes)
        // }

        // const handleFollowClick = async () => {
        //     console.log('in handle follow click')
        //     let tags = []
        //     // get follower list
        //     let following_list = await fetchPost(`${CONTACT_GET_FOLLOWING_LIST_API_ROUTE}`, {
        //         multisigAddress: follower_address
        //     })

        //     console.log(following_list)
        //     for (let i = 0; i < following_list.length; i++) {
        //         let following_pubkey = following_list[i]
        //         let tag = ['p', following_pubkey, 'wss://balancer.swall.xyz', following_profile.full_name]
        //         tags.push(tag)
        //     }

        //     // create follow event
        //     let event = await raven?.follow(tags)

        //     // insert into contact table
        //     let contact = {
        //         following_multisig_address: following_address,
        //         following_pubkey: following_profile.pubkey,
        //         follower_pubkey: follower_profile.pubkey,
        //         follower_multisig_address: follower_address,
        //         follower_current_address: user.wallet,
        //         event_id: event?.id,
        //         status: 'ACTIVE',
        //         created_at: new Date(),
        //         updated_at: new Date()  
        //     }
        //     let contactRes = await fetchPost(`${CONTACT_FOLLOW_API_ROUTE}`, contact)
        //     console.log(contactRes)
        // }
    
        const handleFollow = async () => {
            let event = await raven?.follow([['p', nostr.pubkey, 'wss://balancer.swall.xyz', profile.full_name]]);
            // console.log(JSON.stringify(event!.id))
            let members = await fetch('/api/contact/upsert', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    },
                body: JSON.stringify({
                    pubkey:  profile.pubkey,
                    follower_pubkey: nostr.pubkey,
                    event_id: event!.id,
                    status: 'ACTIVE',
                    created_at: new Date(),
                    updated_at: new Date()
                }),
            })
            let m = await members.json()
            setFollowing(true)
        }

        let actions = <div className="grid grid-cols-1 gap-x-2 my-4">
            <button onClick={onJoin} className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Join</button>
        </div>
        if (isMember) {
            if (isLicenseHolder) {
                actions = <div className="grid grid-cols-3 gap-x-2 my-4">
                        <button className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Exit Channel</button>
                        <button onClick={() => router.push(`/chats/channel/${channel.event_id}`)}  className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Chat</button>
                        <button className="bg-sky py-2 px-1 text-white text-base font-bold font-default rounded-xl">Sell License</button>
                    </div>
            } else {
                actions = <div className="grid grid-cols-2 gap-x-2 my-4">
                        <button onClick={onExit} className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Exit Channel</button>
                        {/* <button className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Chat</button> */}
                        <button onClick={() => router.push(`/licenses/buy/${channel.event_id}`)} className="bg-sky py-2 px-1 text-white text-base font-bold font-default rounded-xl">Buy License</button>
                    </div> 
            }
    }

    if (isCreator) {
    if (isLicenseHolder) {
        actions = <div className="grid grid-cols-3 gap-x-2 my-4">
                <button onClick={() => router.push(`/posts/channel/${channel.event_id}`)} className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Post</button>
                <button onClick={() => router.push(`/chats/channel/${channel.event_id}`)} className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Chat</button>
                <button onClick={() => router.push(`/licenses/sell/${channel.event_id}`)} className="bg-sky py-2 px-1 text-white text-base font-bold font-default rounded-xl">Sell License</button>
            </div>
    } else {
        actions = <div className="grid grid-cols-3 gap-x-2 my-4">
                <button onClick={() => router.push(`/posts/channel/${channel.event_id}`)} className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Post</button>
                <button onClick={() => router.push(`/chats/channel/${channel.event_id}`)} className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Chat</button>
                <button onClick={() => router.push(`/licenses/buy/${channel.event_id}`)} className="bg-sky py-2 px-1 text-white text-base font-bold font-default rounded-xl">Buy License</button>
            </div>
    }
    }

    if (loading) {
        return <div>Loading</div>
    }
        return (
            <div className="w-screen h-auto">
                <div className="flex justify-between items-center px-2 py-2">
                    <div onClick={() => router.push('/channel/overview')} className="text-white text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6 text-sky"/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug">{channel.channel_name}</div>
                    <div onClick={() => router.push('/channel/create')} className="flex gap-x-2">
                        <PlusCircleIcon className="w-6 h-6 text-sky"/>  
                    </div>
                </div>
                {/* <div className="bg-yellow h-40 w-full"> */}
                    <img src={channel.banner} className="h-40 w-full"/>
                {/* </div> */}
                <TabGroup defaultIndex={activeIndex} className='mb-20'>
                    <TabList className='grid grid-cols-3 gap-x-1 p-1 w-screen bg-purpple'>
                        {tabs.map((tab) => (
                        <Tab as={Fragment} key={tab.id}>
                            {({ selected }: {selected: any}) =>                         
                                <button className={ selected ? 'bg-white text-sky text-sm font-bold focus:outline-none px-2 rounded-sm' : 'bg-sky text-white text-sm font-bold focus:outline-none px-2 leading-relaxed rounded-sm' }
                                    //onClick={() => router.push(`${tab.url}`)}
                                    onClick={() => {
                                        //console.log(tab.id)
                                        setActiveIndex(tab.id)
                                    }}
                                >
                                {tab.name}
                                </button>
                            }
                        </Tab>
                        ))}
                    </TabList>
                    <TabPanels className=''>
                        {tabs.map((tab) => (
                            <TabPanel key={tab.id}>
                                {tab.id == 0 && (
                                <>
                                    <div className="flex flex-col h-auto px-2 overflow-aut0 bg-purpple">
                                        <div className="flex justify-between items-center">
                                            <div className="text-lg font-bold font-default text-white">{channel.channel_name}</div>
                                            <div className="flex gap-x-2">
                                                <div className="w-5 h-5 rounded-full bg-yellow flex items-center justify-center">
                                                    <ShareIcon className="text-purpple w-3 h-3 "/>
                                                </div>
                                                <div className="w-5 h-5 rounded-full border border-yellow flex items-center justify-center">
                                                    <BookmarkIcon className="text-yellow w-3 h-3 "/>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-center mt-2">
                                            <div className="flex items-center gap-x-2">
                                                <div className="isolate flex -space-x-1 overflow-hidden">
                                                    <img
                                                    alt=""
                                                    src="https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                                    className="relative z-30 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                                    />
                                                    <img
                                                    alt=""
                                                    src="https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                                    className="relative z-20 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                                    />
                                                    <img
                                                    alt=""
                                                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2.25&w=256&h=256&q=80"
                                                    className="relative z-10 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                                    />
                                                </div>
                                                <div className="text-white text-sm font-normal font-default leading-tight">{memberTotal} members</div>
                                            </div>
                                            <div className="flex items-center gap-x-2">
                                                <div className="isolate flex -space-x-1 overflow-hidden">
                                                    <img
                                                    alt=""
                                                    src="https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                                    className="relative z-30 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                                    />
                                                    <img
                                                    alt=""
                                                    src="https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                                    className="relative z-20 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                                    />
                                                    <img
                                                    alt=""
                                                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2.25&w=256&h=256&q=80"
                                                    className="relative z-10 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                                    />
                                                </div>
                                                <div className="text-white text-sm font-normal font-default leading-tight">{licenseTotal} licenses</div>
                                            </div>
                                        </div>
                                        {/* <div className="grid grid-cols-3 gap-x-2 my-4">
                                            <button className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Post</button>
                                            <button className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Chat</button>
                                            <button className="bg-sky py-2 px-1 text-white text-base font-bold font-default rounded-xl">Sell License</button>
                                        </div> */}
                                        {actions}
                                    </div>
                                        <div className="text-sm font-bold font-default bg-white px-2">Description</div>
                                        <div className="text-sky text-xs font-normal font-default px-2 mt-2 h-40">
                                            {channel.channel_description} 
                                        </div>
                                        <div className="flex justify-between items-center mt-2">
                                            <div className="text-sm font-bold font-default bg-white px-2">License Price(Last 30 days)</div>
                                            {/* <div className='flex justify-end pr-4'>
                                                <ToggleGroup.Root
                                                    className="inline-flex bg-yellow rounded"
                                                    type="single"
                                                    defaultValue="1D"
                                                    aria-label="Text alignment"
                                                >
                                                    <ToggleGroup.Item onClick={() => setValue('1D')} className={toggleGroupItemClasses} value="1D" aria-label="Left aligned">
                                                    1D
                                                    </ToggleGroup.Item>
                                                    <ToggleGroup.Item onClick={() => setValue('7D')} className={toggleGroupItemClasses} value="7D" aria-label="Center aligned">
                                                    7D
                                                    </ToggleGroup.Item>
                                                    <ToggleGroup.Item onClick={() => setValue('30D')} className={toggleGroupItemClasses} value="30D" aria-label="Right aligned">
                                                    30D
                                                    </ToggleGroup.Item>
                                                    <ToggleGroup.Item onClick={() => setValue('1Y')} className={toggleGroupItemClasses} value="1Y" aria-label="Right aligned">
                                                    1Y
                                                    </ToggleGroup.Item>
                                                    <ToggleGroup.Item onClick={() => setValue('ALL')} className={toggleGroupItemClasses} value="ALL" aria-label="Right aligned">
                                                    ALL
                                                    </ToggleGroup.Item>
                                                </ToggleGroup.Root>
                                            </div> */}
                                        </div>
                                        <div className="flex justify-center">
                                            {licensePrices && licensePrices.length > 0 ? <LineChart
                                                width={400}
                                                height={250}
                                                data={data}
                                                margin={{
                                                    top: 20,
                                                    right: 0,
                                                    left: 10,
                                                    bottom: 0,
                                                }}
                                                >
                                                {/* <CartesianGrid strokeDasharray="3 3" /> */}
                                                <XAxis dataKey="name" stroke="#351c75"/>
                                                <YAxis stroke="#351c75" orientation="right"/>
                                                <Tooltip content={<CustomTooltip />}/>
                                                <Legend />
                                                {/* <Line type="monotone" dataKey="pv" stroke="#8884d8" activeDot={{ r: 8 }} /> */}
                                                <Line type="monotone" dataKey="price" stroke="#351c75" />
                                            </LineChart>
                                            :
                                            <div className='font-normal font-default px-10 h-32 flex justify-center items-center'>There is no data available at the moment. Please ack later. </div>
                                            }
                                            
                                        </div>
    
                                    </>)
                                }
                                {tab.id == 1 && (
                                    <div className="px-2 bg-white">
                                        <div className="flex justify-between items-center">
                                            <div className="text-lg font-bold font-default text-purpple">{channel.channel_name}</div>
                                            <div className="flex gap-x-2">
                                                {/* <div className="w-5 h-5 rounded-full bg-yellow flex items-center justify-center">
                                                    <ShareIcon className="text-purpple w-3 h-3 "/>
                                                </div> */}
                                                <div className="w-5 h-5 rounded-full border border-purpple bg-yellow flex items-center justify-center">
                                                    <BookmarkIcon className="text-purpple w-3 h-3 "/>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex justify-center">
                                            <div className="grid grid-cols-3 gap-4 items-center">
                                                <div className="flex gap-x-2">
                                                    <div className="h-11 w-11 bg-yellow rounded-full flex justify-center items-center">
                                                        <ChatBubbleLeftEllipsisIcon className="w-7 h-7 text-purpple"/>
                                                    </div>
                                                    {following? 
                                                    <div onClick={handleUnfollow} className="h-11 w-11 bg-purpple rounded-full flex justify-center items-center">
                                                        <UserMinusIcon className="w-7 h-7 text-yellow"/>
                                                    </div>
                                                    : 
                                                    <div onClick={handleFollow} className="h-11 w-11 bg-yellow rounded-full flex justify-center items-center">
                                                        <UserPlusIcon className="w-7 h-7 text-purpple"/>
                                                    </div>
                                                    }
                                                    
                                                </div>
                                                <div className="rounded-full flex items-center justify-center">
                                                    <img src={profile.avatar} className="w-20 h-20 rounded-full"/>
                                                </div>
                                                <div className="w-10 h-10 text-sky">
                                                    <QrCodeIcon/>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col justify-center items-center mt-2">
                                            <div className="text-center text-sky text-xl font-bold font-default">{profile.user_name}</div>
                                            <div className="text-sky text-xs font-normal font-default">{profile.status}</div>
                                            <div className="text-sky text-xs font-normal font-default">{profile.website}</div>
                                        </div>
                                        <div className="flex justify-between items-center w-full mt-2">
                                            <div className="flex items-center">
                                                <div className="w-3 h-3 text-purpple"><KeyIcon/></div>
                                                <div className="text-purpple text-xs font-bold font-default">
                                                    Public key
                                                </div>
                                            </div>
                                            <div className="flex justify-end items-center relative">
                                                <Toast.Provider swipeDirection="up">
                                                    <div onClick={handlePubCopyClick} className="text-purpple w-5 h-5 flex items-center ">
                                                        <ClipboardDocumentIcon/>
                                                    </div>
                                                    <Toast.Root         
                                                        open={pubCopy}
                                                        onOpenChange={setPubCopy} duration={3000} className='absolute bottom-10 right-10 flex gap-x-2 items-center shadow-lg bg-sky text-white rounded-xl'>
                                                        <Toast.Description className='font-bold px-2 py-1 w-32 text-center'>
                                                            <div>Public key</div>
                                                            <div>Copied!</div>
                                                        </Toast.Description>
                                                    </Toast.Root>
                                                    <Toast.Viewport />
                                                </Toast.Provider>
                                            </div>
                                        </div>
    
                                        <div className="w-full">
                                            <div className="bg-sky h-auto rounded-2xl flex items-center py-2 justify-center">
                                                <span className="text-center text-white text-xs font-normal font-default leading-3 px-2">{truncateMiddle(profile.pubkey, 20, '...')}</span>
                                            </div>
                                        </div>
                                        <div className="text-purpple text-base font-bold font-default px-2 mt-4">Creator Bio</div>
                                        <div className="text-sky text-sm font-normal font-default h-24 px-2 flex-wrap truncate">
                                            {profile.bio}
                                        </div>
                                        <div className="flex justify-between px-2 mt-4">
                                            <div className="text-purpple text-base font-bold font-default">Posts</div>
                                            <div className="flex items-center gap-x-1">
                                                <div className="text-sky text-base font-default">View All</div>
                                                <div className="text-sky w-4 h-4"><ChevronRightIcon/></div>
                                            </div>
                                        </div>
                                        <div className="mt-4 px-2">
                                            <MyPostsGallery multisigAddress={multisigAddress}/>
                                        </div>
                                        <div className="flex justify-between px-2 mt-4">
                                            <div className="text-purpple text-base font-bold font-default">Channels</div>
                                            <div className="flex items-center gap-x-1">
                                                <div className="text-sky text-base font-default">View All</div>
                                                <div className="text-sky w-4 h-4"><ChevronRightIcon/></div>
                                            </div>
                                        </div>
                                        <div className="mt-4 mb-20 px-2">
                                            <MyChannelsGallery multisigAddress={multisigAddress}/>
                                        </div>
                                    </div>
                                )}
                                {tab.id == 2 && (
                                <>
                                    <div className="flex flex-col h-auto px-2 overflow-aut0 bg-purpple">
                                        <div className="flex justify-between items-center">
                                            <div className="text-lg font-bold font-default text-white">{channel.channel_name}</div>
                                            <div className="flex gap-x-2">
                                                <div className="w-5 h-5 rounded-full bg-yellow flex items-center justify-center">
                                                    <ShareIcon className="text-purpple w-3 h-3 "/>
                                                </div>
                                                <div className="w-5 h-5 rounded-full border border-yellow flex items-center justify-center">
                                                    <BookmarkIcon className="text-yellow w-3 h-3 "/>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-center mt-2">
                                            <div className="flex items-center gap-x-2">
                                                <div className="isolate flex -space-x-1 overflow-hidden">
                                                    <img
                                                    alt=""
                                                    src="https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                                    className="relative z-30 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                                    />
                                                    <img
                                                    alt=""
                                                    src="https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                                    className="relative z-20 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                                    />
                                                    <img
                                                    alt=""
                                                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2.25&w=256&h=256&q=80"
                                                    className="relative z-10 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                                    />
                                                </div>
                                                <div className="text-white text-sm font-normal font-default leading-tight">802,888 members</div>
                                            </div>
                                            <div className="flex items-center gap-x-2">
                                                <div className="isolate flex -space-x-1 overflow-hidden">
                                                    <img
                                                    alt=""
                                                    src="https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                                    className="relative z-30 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                                    />
                                                    <img
                                                    alt=""
                                                    src="https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                                    className="relative z-20 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                                    />
                                                    <img
                                                    alt=""
                                                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2.25&w=256&h=256&q=80"
                                                    className="relative z-10 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                                    />
                                                </div>
                                                <div className="text-white text-sm font-normal font-default leading-tight">80,888 licenses</div>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 my-4">
                                            {/* <button className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Give Away</button> */}
                                            {/* <button className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Chat</button>
                                            <button className="bg-sky py-2 px-1 text-white text-base font-bold font-default rounded-xl">Sell License</button> */}
                                                <Dialog.Root open={open} onOpenChange={() => setOpen(true)}>
                                                    <Dialog.Trigger asChild className="w-full">
                                                        {/* <div className="px-4 hover:text-white mb-20 w-full"> */}
                                                            {/* <div className="flex gap-x-2 items-center hover:bg-gray-100 shadow-xl my-2 py-4 px-4">
                                                                <div className="text-sky text-base ">L</div>
                                                                <div className="text-sky text-base">Logout</div>
                                                            </div> */}
                                                            <button className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Give Away</button>
                                                        {/* </div> */}
                                                    </Dialog.Trigger>
                                                    <Dialog.Portal>
                                                        <Dialog.Overlay className="bg-gray-100 data-[state=open]:animate-overlayShow fixed inset-0" />
                                                        <Dialog.Content className='bg-purpple rounded-2xl data-[state=open]:animate-contentShow fixed right-[20%] left-[20%] top-[30%]'>
                                                            <Dialog.Title className="text-center text-white text-lg font-semibold font-default">
                                                                Unlock Boosting Power
                                                            </Dialog.Title>
                                                            <Dialog.Description className="text-white text-xs font-normal font-default px-4">
                                                            Only licensed members can create giveaways. Ready to level up? Purchase a license now!
                                                            </Dialog.Description>
                                                            <div className="grid grid-cols-2 mt-2 border-t-2 border-white py-4">
                                                                <div className="border-r-2 border-white flex justify-center">
                                                                    <button className="text-white text-base font-bold font-default">Buy License</button>
                                                                </div>
                                                                <div className="border-l-2 border-white flex justify-center">
                                                                    <button onClick={() => setOpen(false)} className="text-white text-base font-bold font-default">Cancel</button>
                                                                </div>
                                                                
                                                            </div>
                                                        </Dialog.Content>
                                                    </Dialog.Portal>
                                                </Dialog.Root>
                                        </div>
                                    </div>
                                    <div className="text-sm font-bold font-default bg-white px-2">Description</div>
                                    <div className="px-2 w-full">
                                        <Progress.Root
                                            className="relative overflow-hidden bg-sky rounded-full h-10"
                                            style={{
                                                // Fix overflow clipping in Safari
                                                // https://gist.github.com/domske/b66047671c780a238b51c51ffde8d3a0
                                                transform: 'translateZ(0)',
                                            }}
                                            value={progress}
                                            >
                                            <Progress.Indicator
                                                className="bg-purpple w-full h-full transition-transform duration-[660ms] ease-[cubic-bezier(0.65, 0, 0.35, 1)]"
                                                style={{ transform: `translateX(-${100 - progress}%)` }}
                                            />
                                        </Progress.Root>
                                        <div className="text-purpple">{progress}</div>
                                        <div className="text-sky font-normal font-default text-base">
                                        Members who create giveaways and participate in boosting will benefit from reduced network fees and earn additional bonuses.
                                        </div>
                                        <div className="text-sky font-bold font-default text-base">
                                            Level 1
                                        </div>
                                        <li className="text-sky font-normal font-default text-base">
                                        Member Target: Add 200 new members
                                        </li>
                                        <li className="text-sky font-normal font-default text-base">
                                        License Target: Sell 20 licenses
                                        </li>
                                        <div className="text-sky font-bold font-default text-base">
                                            Level 2
                                        </div>
                                        <li className="text-sky font-normal font-default text-base">
                                            Member Target: Add 1,000 new members
                                        </li>
                                        <li className="text-sky font-normal font-default text-base">
                                            License Target: Sell 100 licenses
                                        </li>
                                        <div className="text-sky font-bold font-default text-base">
                                            Level 3
                                        </div>
                                        <li className="text-sky font-normal font-default text-base">
                                        Member Target: Add 200 new members
                                        </li>
                                        <li className="text-sky font-normal font-default text-base">
                                        License Target: Sell 20 licenses
                                        </li>
                                        <div className="text-sky font-bold font-default text-base">
                                            Level 4
                                        </div>
                                        <li className="text-sky font-normal font-default text-base">
                                        Member Target: Add 200 new members
                                        </li>
                                        <li className="text-sky font-normal font-default text-base">
                                        License Target: Sell 20 licenses
                                        </li>
                                        <div className="text-sky font-bold font-default text-base">
                                            Level 5
                                        </div>
                                        <li className="text-sky font-normal font-default text-base">
                                        Member Target: Add 200 new members
                                        </li>
                                        <li className="text-sky font-normal font-default text-base">
                                        License Target: Sell 20 licenses
                                        </li>
                                        <div className="text-sky font-bold font-default text-base">
                                        Unlock Exclusive Benefits
                                        </div>
                                        <div className="text-sky font-normal font-default text-base">
                                        Upon reaching Level 5, the licensed members will gain access to powerful referral features designed to further boost the community growth and maximize their incentives and rewards. Engage your network and watch your influence expand exponentially.
                                        </div>
                                    </div>
                                </>
                                )}
                            </TabPanel>
                        ))}
                    </TabPanels>
                </TabGroup>
                <BottomNav index={1} user={null}/>
                {/* <div className="flex gap-x-2 justify-around items-end h-full">
                        <button className="text-white">About Channel</button>
                        <button>Creator Bio</button>
                        <button>Boost Channel</button>
                    </div> */}
                
            </div>
        )
})  