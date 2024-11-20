import React,{ Fragment, useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { checkRole, fetchPost, getChannelKV, getProfileKV } from "client";
import { truncateMiddle } from "utils/truncate";
import * as Progress from '@radix-ui/react-progress';
import * as Dialog from '@radix-ui/react-dialog';
import * as Toast from '@radix-ui/react-toast';
import { getNostrKV } from "client/nostr";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { ArrowLeftIcon, ArrowRightIcon, BookmarkIcon, ChatBubbleLeftEllipsisIcon, ChevronRightIcon, 
    KeyIcon, PlusCircleIcon, QrCodeIcon, ShareIcon, UserMinusIcon, UserPlusIcon, ClipboardDocumentIcon, 
    EllipsisHorizontalIcon,
    EllipsisVerticalIcon} from "@heroicons/react/24/outline";
import { IoShareSocialOutline } from "react-icons/io5";
import { AiOutlinePlus } from "react-icons/ai";
import { FaBookmark, FaPlus } from "react-icons/fa6";
import { GetServerSideProps } from "next"
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import { useRouter } from "next/router";
import { useAtom } from "jotai";
import { ravenAtom } from "atoms";
import BottomNav from "components/nav/BottomNav";
import { IoIosSend } from "react-icons/io";
import { TbLicense } from "react-icons/tb";
import { LuBookMinus } from "react-icons/lu";
import { HiMiniUserGroup } from "react-icons/hi2";
import { IoChatboxOutline } from "react-icons/io5";
import { SlUserFollow } from "react-icons/sl";
import ChannelActions from "components/channel-actions";
import { CHANNEL_GET_BY_EVENT_ID_API_ROUTE } from "const";

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    console.log('in channel details ' + slug)
    let multisigAddress = ''
    if ( context.query.multisigAddress ) {
        multisigAddress = context.query.multisigAddress as string
        console.log('in channel details ' + multisigAddress)
    }
    let channel_id = slug
    let nostr = await getNostrKV(multisigAddress)
    console.log('in channel details nostr ' + JSON.stringify(nostr.pub))
    if (!nostr) {
       //redir
    }

    let channel = await getChannelKV(multisigAddress, channel_id)
    let profile = await getProfileKV(multisigAddress, multisigAddress)
    let checkRoleRes = await checkRole(channel_id, multisigAddress)
    console.log('in channel details ' + JSON.stringify(checkRoleRes))
    let role = {
        isCreator: checkRoleRes?.isCreator || false ,
        isLicenseHolder: checkRoleRes?.isLicenseHolder || false,
        isMember: checkRoleRes?.isMember || false
    }

    return { props: { multisigAddress, nostr: nostr, channel: channel, 
        profile: profile, role: role } };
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

export default withZkLoginSessionRequired( ({session, multisigAddress, nostr, channel, profile, role} 
    : {session: any, multisigAddress: string, nostr: any, channel: any, profile: any, role: any}) => {
        const router = useRouter()
        let { isCreator, isLicenseHolder, isMember } = role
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

    // if (loading) {
    //     return <div>Loading</div>
    // }
        return (
            <div className="w-screen h-auto">
                <div className="flex justify-between items-center px-2 py-2">
                    <div onClick={() => router.back()} className="text-white text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6 text-sky"/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug">{channel.channel_name}</div>
                    <div className="flex gap-x-2 items-center">
                        <div onClick={() => router.push('/channel/create')} className="flex">
                            <AiOutlinePlus className="w-6 h-6 text-sky"/>  
                        </div>
                        <div onClick={() => router.push('/channel/create')} className="flex">
                            <IoShareSocialOutline  className="w-6 h-6 text-sky"/>  
                        </div>
                        <div onClick={() => router.push('/channel/create')} className="flex gap-x-2">
                            <EllipsisVerticalIcon className="w-6 h-6 text-sky"/>  
                        </div>
                    </div>
                </div>
                {/* <div className="bg-yellow h-40 w-full"> */}
                    <img src={channel.banner} className="h-40 w-full"/>
                {/* </div> */}
                <div>
                    <div className="flex flex-col h-auto px-2 overflow-aut0 bg-yellow">
                        {/* <div className="flex justify-between items-center">
                            <div className="text-lg font-bold font-default text-violet-950">{channel.channel_name}</div> */}
                            {/* <div className="flex gap-x-2">
                                <div className="w-5 h-5 rounded-full bg-yellow flex items-center justify-center">
                                    <ShareIcon className="text-purpple w-3 h-3 "/>
                                </div>
                                <div className="w-5 h-5 rounded-full border border-yellow flex items-center justify-center">
                                    <BookmarkIcon className="text-yellow w-3 h-3 "/>
                                </div>
                            </div> */}
                        {/* </div> */}
                        <div className="flex justify-between items-center mt-2">
                            <div className="text-lg font-bold font-default text-purpple">{channel.channel_name}</div>
                            <div className="bg-sky w-6 h-6 rounded-full flex justify-center items-center">
                                <FaBookmark  className="w-4 h-4 text-white"/>
                            </div>
                        </div>
                        <div className="flex justify-between items-center mt-2">
                            <div className="flex items-center gap-x-2">
                            <div>
                                <HiMiniUserGroup className="w-4 h-4 text-violet-950"/>
                            </div>
                                <div className="text-violet-950 text-sm font-normal font-default leading-tight">{memberTotal} members</div>
                            </div>
                            <div className="flex items-center gap-x-2">
                                <div>
                                    <TbLicense className="w-5 h-5"/>
                                </div>
                                <div className="text-violet-950 text-sm font-normal font-default leading-tight">{licenseTotal} licenses</div>
                            </div>
                        </div>
                        {/* <div className="grid grid-cols-3 gap-x-2 my-4">
                            <button className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Post</button>
                            <button className="bg-sky py-2 px-2 text-white text-base font-bold font-default rounded-xl">Chat</button>
                            <button className="bg-sky py-2 px-1 text-white text-base font-bold font-default rounded-xl">Sell License</button>
                        </div> */}
                        {/* {actions} */}
                        {/* <ChannelActions role={role} channel={channel} nostr={nostr} multisigAddress={multisigAddress}/> */}
                        {/* <div className="w-screen px-4 flex justify-around items-center my-2">
                            <div className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <IoIosSend className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Post</div>
                            </div>
                            <div className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <IoChatboxOutline className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Chat</div>
                            </div>
                            <div className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <LuBookMinus className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Sell License</div>
                            </div>
                        </div> */}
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
                </div>
                <BottomNav index={1} user={null}/>
                {/* <div className="flex gap-x-2 justify-around items-end h-full">
                        <button className="text-white">About Channel</button>
                        <button>Creator Bio</button>
                        <button>Boost Channel</button>
                    </div> */}
                
            </div>
        )
})  