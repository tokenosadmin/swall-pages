import React,{ Fragment, useEffect, useState } from "react";
import { checkRole, getChannelKV, getLicenseByChannel, getLicenseTotal, getMemberTotal, getProfileKV } from "client";
import { getNostrKV } from "client/nostr";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { ArrowLeftIcon, EllipsisVerticalIcon, MagnifyingGlassIcon} from "@heroicons/react/24/outline";
import { IoShareSocialOutline } from "react-icons/io5";
import { AiOutlinePlus } from "react-icons/ai";
import { FaBookmark, FaPlus, FaRegBookmark } from "react-icons/fa6";
import * as Popover from '@radix-ui/react-popover';
import { GetServerSideProps } from "next"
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
import ChannelPriceHistoryList from "components/channel-price-history-list";
import { CHANNEL_CREATE_ROUTE, CHANNEL_CREATOR_BIO_ROUTE, CHANNEL_OVERVIEW_ROUTE } from "const";
import { getMultisigKV } from "client/multisig";

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let channel_id = slug[0]
    let owner = slug[1]
    //console.log('in channel details ' + channel_id + ' ' + owner)
    let nostr = await getNostrKV(owner)

    let license = null
    let channel = await getChannelKV(owner, channel_id)
    let profile = await getProfileKV(owner, nostr.pub)
    let checkRoleRes = await checkRole(channel_id, owner)
    let role = {
        isCreator: checkRoleRes?.isCreator || false ,
        isLicenseHolder: checkRoleRes?.isLicenseHolder || false,
        isMember: checkRoleRes?.isMember || false
    }
    let memberTotal = await getMemberTotal(owner, channel_id)
    let licenseTotal = await getLicenseTotal(owner, channel_id)
    let licenseByChannel = await getLicenseByChannel(owner, channel_id)
   // console.log('in channel details ' + JSON.stringify(licenseByChannel))
    if (licenseByChannel && licenseByChannel.length > 0) {
        license= licenseByChannel[0]
    }

    return { props: { owner: owner, channel: channel, 
        profile: profile, memberTotal: memberTotal, licenseTotal: licenseTotal, license: license } };
}


// const CustomTooltip = ({ active, payload, label }: any) => {
//     if (active && payload && payload.length) {
//         return (
//             // <div className="custom-tooltip">
//                 <p className="text-purpple border-2 border-purpple px-2 py-1 rounded-2xl">{`${label} : ${payload[0].value}`}</p>
//                // <p className="intro">{getIntroOfPage(label)}</p>
//                // <p className="desc">Anything you want can be displayed here.</p>
//             //</div>
//         );
//     }
  
//     return null;
// }

export default withZkLoginSessionRequired( ({session, owner, channel, memberTotal, licenseTotal, license} 
    : {session: any, owner: string, channel: any, memberTotal: any, licenseTotal: any, license: any}) => {
        const { user, localSession } = session
        const [pubCopy, setPubCopy] = useState(false)
        const [loading, setLoading] = useState(true)
        const [open, setOpen] = useState(false)
        const [licensePrices, setLicensePrices] = useState<any[]>([])
        const [raven] = useAtom(ravenAtom);
        const [following, setFollowing] = useState(false)
        const [contact, setContact] = useState<any>(null)
        const [multisigAddress, setMultisigAddress] = useState<string>('')
        const [nostr, setNostr] = useState<any>(null)
        const [myProfile, setMyProfile] = useState<any>(null)
        const [role, setRole] = useState<any>(null)
        const router = useRouter();
        //console.log('in channel details ' + JSON.stringify(memberTotal) + ' ' + JSON.stringify(licenseTotal))

        let pub = ''

        useEffect(() => {
            const getData = async () => {
                if (user.wallet) {
                    let multisigAddress = await getMultisigKV(user.wallet)
                    if (multisigAddress) {
                        setMultisigAddress(multisigAddress)
                    }
                    let nostr = await getNostrKV(multisigAddress)
                    if (nostr) {
                        setNostr(nostr)
                    }
                    let myProfile = await getProfileKV(multisigAddress, nostr.pub)
                    if (myProfile) {
                        setMyProfile(myProfile)
                    }
                    let checkRoleRes = await checkRole(channel.event_id, multisigAddress)
                    let role = {
                        isCreator: checkRoleRes?.isCreator || false ,
                        isLicenseHolder: checkRoleRes?.isLicenseHolder || false,
                        isMember: checkRoleRes?.isMember || false
                    }
                    setRole(role)
                }
            }
            getData()
            setLoading(false)
        }, [user.wallet])
    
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
    
        // const handleUnfollow = async () => {
        //     console.log(JSON.stringify(contact))
        //     let event = await raven?.deleteEvents([contact!.event_id]);
        //     let members = await fetch('/api/contact/upsert', {
        //         method: 'POST',
        //         headers: {
        //             'Content-Type': 'application/json',
        //             },
        //         body: JSON.stringify({
        //             pubkey:  profile.pubkey,
        //             follower_pubkey: nostr.pubkey,
        //             event_id: contact!.event_id,
        //             new_event_id: event?.id,
        //             status: 'INACTIVE',
        //             created_at: contact!.created_at,
        //             updated_at: new Date()
        //         }),
        //     })
        //     let m = await members.json()
        //     setFollowing(false)
        // }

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
    
        // const handleFollow = async () => {
        //     let event = await raven?.follow([['p', nostr.pubkey, 'wss://balancer.swall.xyz', profile.full_name]]);
        //     // console.log(JSON.stringify(event!.id))
        //     let members = await fetch('/api/contact/upsert', {
        //         method: 'POST',
        //         headers: {
        //             'Content-Type': 'application/json',
        //             },
        //         body: JSON.stringify({
        //             pubkey:  profile.pubkey,
        //             follower_pubkey: nostr.pubkey,
        //             event_id: event!.id,
        //             status: 'ACTIVE',
        //             created_at: new Date(),
        //             updated_at: new Date()
        //         }),
        //     })
        //     let m = await members.json()
        //     setFollowing(true)
        // }

        const handleShareClick = () => {
            console.log('in handle share click')
        }

        if (loading) {
            return (
                <div className="w-screen h-auto">
                    <div className="text-violet-950 text-base font-normal font-default leading-tigh mt-4">Loading...</div>
                </div>
            )
        }

        return (
            <div className="w-screen h-auto">
                <div className="grid grid-cols-3 p-2">
                    <div onClick={() => window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}`)} className="text-white text-sm font-bold font-default leading-snug grid-cols-1">
                        <ArrowLeftIcon className="w-6 h-6 text-sky"/>
                    </div>
                    <div className="flex justify-center items-center">
                        <div className="text-sky text-lg font-bold font-default leading-snug grid-cols-1">{channel.channel_name}</div>
                    </div>
                    <div className="flex justify-end items-center">
                        <div className="flex gap-x-2 items-center grid-cols-1">
                            <div onClick={() => router.push(CHANNEL_CREATE_ROUTE)} className="flex">
                                <AiOutlinePlus className="w-6 h-6 text-sky"/>  
                            </div>
                            <div onClick={handleShareClick} className="flex">
                                <IoShareSocialOutline  className="w-6 h-6 text-sky"/>  
                            </div>
                            <Popover.Root>
                            <Popover.Trigger asChild>
                                <EllipsisVerticalIcon className="w-6 h-6 text-sky"/>
                            </Popover.Trigger>
                            <Popover.Portal>
                                <Popover.Content className="bg-sky rounded-md focus:outline-none" side='left' align='start' alignOffset={30}>
                                    <div className="border-b border-white flex items-center px-2 py-1">
                                        <MagnifyingGlassIcon className="w-4 h-4 text-white"/>
                                        <div className="text-white font-default font-semibold text-base px-2 py-1">Search</div>
                                    </div>
                                    {/* <div onClick={() => window.location.replace(`${CHANNEL_DETAILS_ROUTE}/${channel.event_id}/${multisigAddress}`)} className="border-b border-white">
                                        <div className="text-white font-default font-semibold text-base px-2 py-1">About Channel</div>
                                    </div> */}
                                    <div onClick={() => window.location.replace(`${CHANNEL_CREATOR_BIO_ROUTE}/${channel.event_id}/${channel.owner}`)} className="text-white font-default font-semibold text-base p-2">Creator Bio</div>
                                </Popover.Content>
                            </Popover.Portal>
                        </Popover.Root>  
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
                            {role?.isMember ? (
                                <div className="bg-sky w-6 h-6 rounded-full flex justify-center items-center">
                                    <FaBookmark  className="w-4 h-4 text-white"/>
                                </div>
                            ) : (
                                <div className="bg-sky w-6 h-6 rounded-full flex justify-center items-center">
                                    <FaRegBookmark  className="w-4 h-4 text-white"/>
                                </div>
                            ) }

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
                        <ChannelActions role={role} channel={channel} nostr={nostr} multisigAddress={multisigAddress} session={session} license={license} owner={owner} onLoadingChange={setLoading}/>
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
                    <div className="flex flex-col mt-2 pb-20">
                        <div className="text-sm font-bold font-default bg-white px-2">License Price(Last 30 days)</div>
                        <div className="flex flex-col h-auto px-2 overflow-auto">
                            <ChannelPriceHistoryList channel={channel}/>
                        </div>
                    </div>
                </div>
                {/* <BottomNav index={2} user={null}/> */}
            </div>
        )
})  