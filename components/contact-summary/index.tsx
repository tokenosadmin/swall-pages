import { IconButton } from "@mui/material"
import { ChatBubbleLeftEllipsisIcon } from "@heroicons/react/24/outline"
import { CHAT_DM_ROUTE, MULTISIG_RETRIEVE_KV_ROUTE, CONTACT_FOLLOW_API_ROUTE, CONTACT_GET_FOLLOWING_LIST_API_ROUTE, CONTACT_UNFOLLOW_API_ROUTE, FOLLOW_STATUS, CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE } from "~/const"
import { ArrowLeftIcon, ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import { CONTACT_EXPLORE_ROUTE } from "~/const"
import moment from "moment-timezone";
import QRShareDrawer from "~/components/qr-share-drawer";
import { SHARE_HOST } from "~/lib/api/move";
import * as Toast from '@radix-ui/react-toast';
import UnfollowDrawer from "~/components/unfollow-drawer";
import { SlUserFollow, SlUserUnfollow } from "react-icons/sl";
import { QrCodeIcon } from "@heroicons/react/24/outline";
import { truncateMiddle } from "utils/truncate";
import { nip19 } from "nostr-tools";
import { DEFAULT_PICTURE } from "~/const";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import FollowDrawer from "../follow-drawer";
import { fetchPost, getContactByAddressIdentifier, getProfileKV } from "~/client";
import { ravenAtom } from "~/atoms";
import { useAtom } from "jotai";
import ContactWithdrawDrawer from "../contact-withdraw-drawer";


export default function ContactSummary({following_address, following_profile, follower_address, follower_profile, user}
    : {following_address: string, following_profile: any, follower_address: string, follower_profile: any, user: any}) {

    const [followOpen, setFollowOpen] = useState(false)
    const [unfollowOpen, setUnfollowOpen] = useState(false)
    const [QRshareOpen, setQRshareOpen] = useState(false)
    const [withdrawOpen, setWithdrawOpen] = useState(false)
    const [pubCopy, setPubCopy] = useState(false)
    const [link, setLink] = useState<string>('')
    const [raven] = useAtom(ravenAtom)
    const router = useRouter()
    const [isFollowing, setIsFollowing] = useState(false)
    const [isPending, setIsPending] = useState(false)

    // useEffect(() => {
    //     const getData = async () => {   
    //         setLink(`${SHARE_HOST}/${following_address}`)
    //     }
    //     getData()
    //     //setIsLoading(false)
    // }, [following_address])

    useEffect(() => {
        const getData = async () => {
            // let multisig = await fetchPost(`${MULTISIG_RETRIEVE_KV_ROUTE}`, {
            //     wallet: user.wallet
            // })
            // console.log('multisig', multisig)
            // let profileRes = await getProfileKV(multisig)
            // setFollowerProfile(profileRes)
            // let following = await fetchPost(`${CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE}`, {
            //     follower_multisig_address: follower_address,
            //     following_multisig_address: following_address
            // })
            
            // console.log('following', following)
            // if (following) {
            //     setIsFollowing(true)
            // }
            setLink(`${SHARE_HOST}/${following_address}`)
            let contact = await getContactByAddressIdentifier(follower_address, following_address, FOLLOW_STATUS.ACTIVE)
            //console.log('contact', contact)
            if (contact) {
                setIsFollowing(true)
            }

            let pendingContact = await getContactByAddressIdentifier(follower_address, following_address, FOLLOW_STATUS.PENDING)
            if (pendingContact) {
                setIsPending(true)
            }
        }
        getData()
    }, [follower_address, following_address])

    const onFollowOpenChange = () => {
        setFollowOpen(false)
    }

    const onUnfollowOpenChange = () => {
        setUnfollowOpen(false)
    }

    const onWithdrawOpenChange = () => {
        setWithdrawOpen(false)
    }

    const handlePubCopyClick = () => {
        navigator.clipboard.writeText(following_profile.pubkey) // Write text to clipboard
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

    const handleFollowClick = async () => {
        let tags = []
        // get follower list
        let following_list = await fetchPost(`${CONTACT_GET_FOLLOWING_LIST_API_ROUTE}`, {
            multisigAddress: follower_address
        })
        console.log('following list', following_list)
        for (let i = 0; i < following_list.length; i++) {
            let following_pubkey = following_list[i]
            console.log('following pubkey', following_pubkey)
            let tag = ['p', following_pubkey.following_pubkey, 'wss://balancer.swall.xyz', following_profile.full_name]
            tags.push(tag)
            
        }
        //console.log(tags)
        // create follow event
        let event = await raven?.follow(tags)

        // insert into contact table
        let contact = {
            following_multisig_address: following_address,
            following_pubkey: following_profile.pubkey,
            follower_pubkey: follower_profile?.pubkey,
            follower_multisig_address: follower_address,
            follower_current_address: user.wallet,
            event_id: event?.id,
            status: FOLLOW_STATUS.PENDING,
            identifier_status: FOLLOW_STATUS.INACTIVE,
            created_at: new Date(),
            updated_at: new Date()  
        }
        let contactRes = await fetchPost(`${CONTACT_FOLLOW_API_ROUTE}`, contact)
        setIsFollowing(true)
    }


    const handleUnfollowClick = async () => {
        // Create new follow tags without current user
        let tags = []
        let following_list = await fetchPost(`${CONTACT_GET_FOLLOWING_LIST_API_ROUTE}`, {
            multisigAddress: follower_address
        })

        // Filter out current user and create new tags
        for (let i = 0; i < following_list.length; i++) {
            let following_pubkey = following_list[i]
            if (following_pubkey !== following_profile.pubkey) {
                let tag = ['p', following_pubkey.following_pubkey , 'wss://balancer.swall.xyz', following_profile.full_name]
                tags.push(tag)
            }
        }

        // Create new follow event without current user
        let newEvent = await raven?.follow(tags)
        console.log('following address', following_address)
        console.log('follower address', follower_address)

        // Update contact status to inactive
        let contact = {
            following_multisig_address: following_address,
            following_pubkey: following_profile.pubkey, 
            follower_pubkey: follower_profile?.pubkey,
            follower_multisig_address: follower_address,
            follower_current_address: user.wallet,
            event_id: newEvent?.id,
            status: FOLLOW_STATUS.INACTIVE,
            identifier_status: FOLLOW_STATUS.ACTIVE,
            updated_at: new Date()
        }
        await fetchPost(`${CONTACT_FOLLOW_API_ROUTE}`, contact)
        setIsFollowing(false)
    }


    const handleWithdrawClick = async () => {

        let tags = []
        let following_list = await fetchPost(`${CONTACT_GET_FOLLOWING_LIST_API_ROUTE}`, {
            multisigAddress: follower_address
        })

        // Filter out current user and create new tags
        for (let i = 0; i < following_list.length; i++) {
            let following_pubkey = following_list[i]
            if (following_pubkey !== following_profile.pubkey) {
                let tag = ['p', following_pubkey.following_pubkey , 'wss://balancer.swall.xyz', following_profile.full_name]
                tags.push(tag)
            }
        }

        // Create new follow event without current user
        let newEvent = await raven?.follow(tags)

        // Update contact status to inactive
        let contact = {
            following_multisig_address: following_address,
            following_pubkey: following_profile.pubkey, 
            follower_pubkey: follower_profile?.pubkey,
            follower_multisig_address: follower_address,
            follower_current_address: user.wallet,
            event_id: newEvent?.id,
            status: FOLLOW_STATUS.INACTIVE,
            identifier_status: FOLLOW_STATUS.PENDING,
            updated_at: new Date()
        }
        await fetchPost(`${CONTACT_FOLLOW_API_ROUTE}`, contact)
        setIsFollowing(false)
    }


    return (
        <>
            <div className="h-fit bg-white">
                {/* <div className="grid grid-cols-3 px-2 pt-2">
                    <div className="col-span-1">
                        <div className="flex items-center">
                            <ArrowLeftIcon onClick={() => router.replace(`${CONTACT_EXPLORE_ROUTE}/${follower_address}`)} className="w-6 h-6 text-sky"/>
                        </div>
                    </div>
                    <div className="col-span-1">
                        <div className="flex justify-center items-center">
                            <div className="text-center text-sky text-lg font-bold font-default leading-snug w-full">
                                Contact Details
                            </div>
                        </div>
                    </div>
                    <div className="col-span-1">
                    </div>
                </div> */}
                <div className="flex flex-col justify-center items-center gap-y-2">
                    <div className="w-20 h-20 rounded-full bg-gray-200 mt-4">
                        {following_profile ? <Image src={following_profile.avatar} width={500} height={500}  className="rounded-full" alt="profile"/> 
                            : 
                        <Image src={DEFAULT_PICTURE} width={500} height={500}  className="rounded-full" alt="profile"/>
                        }
                    </div>
                    {following_address === follower_address && <div onClick={() => setQRshareOpen(true)} className="flex items-center">
                        <span className="w-7 h-7 text-violet-950"><QrCodeIcon/></span>
                    </div>}
                    <QRShareDrawer QRshareOpen={QRshareOpen} onQRshareOpenChange={setQRshareOpen} link={link}/>
                    <div className="text-center text-violet-950 text-xl font-bold font-default">{following_profile?.full_name}</div>
                    <div className="text-center text-violet-950 text-xs font-normal font-default">{following_profile?.status}</div>
                    <div className="text-center text-violet-950 text-xs font-normal font-default">{following_profile?.website}</div>
                    <div className="text-center text-violet-950 text-xs font-normal font-default">Joined Nostr {following_profile && following_profile.joined && moment(following_profile.joined).format('YYYY-MM-DD')}</div>
                    <div className="flex justify-between w-full px-5">
                        <div className="flex items-center">
                            <div className="text-purpple text-xs font-bold font-default">
                                Public key
                            </div>
                        </div>
                        <div className="flex justify-end items-center">
                            <Toast.Provider swipeDirection="up">
                                <div onClick={handlePubCopyClick} className="text-violet-950 w-5 h-5 flex items-center">
                                    <ClipboardDocumentIcon/>
                                </div>
                                <Toast.Root         
                                    open={pubCopy}
                                    onOpenChange={setPubCopy} duration={3000} className='absolute top-0 left-0 flex gap-x-2 items-center shadow-lg bg-sky text-white w-full'>
                                    <Toast.Description className='font-bold px-2 py-6 text-center w-full'>
                                        <div>Address Copied</div>
                                    </Toast.Description>
                                </Toast.Root>
                                <Toast.Viewport />
                            </Toast.Provider>
                        </div>
                    </div>
                    <div className="w-full px-5">
                        <div className="bg-violet-950 h-auto rounded-2xl flex items-center py-2 justify-center">
                            <span className="text-center text-white text-xs font-normal font-default leading-3 px-2">
                                {following_profile.pubkey && truncateMiddle(nip19.npubEncode(following_profile.pubkey), 25, '....')}
                            </span>
                        </div>
                    </div>
                    <div className="w-screen px-4 flex justify-center items-center my-2">
                        {!isFollowing && !isPending &&
                        <>
                            <div className="flex flex-col items-center hover:cursor-pointer">
                                <IconButton onClick={() => setFollowOpen(true)}>
                                    <SlUserFollow className="h-6 w-6 text-sky"/>
                                </IconButton>
                                <div className="text-sky text-xs font-normal font-default">Follow</div>
                            </div>
                            <FollowDrawer followOpen={followOpen} onFollowOpenChange={onFollowOpenChange} onFollowConfirm={handleFollowClick}/>
                        </>}
                        {!isFollowing && isPending &&
                        <>
                            <div className="flex flex-col items-center hover:cursor-pointer">
                                <IconButton onClick={() => setFollowOpen(true)}>
                                    <SlUserFollow className="h-6 w-6 text-sky"/>
                                </IconButton>
                                <div className="text-sky text-xs font-normal font-default">Withdraw</div>
                            </div>
                            <ContactWithdrawDrawer withdrawOpen={withdrawOpen} onWithdrawOpenChange={onWithdrawOpenChange} onWithdrawConfirm={handleWithdrawClick}/>
                        </>}
                        {isFollowing && 
                        <div className="flex gap-x-4"> 
                            <div onClick={() => {router.replace(`${CHAT_DM_ROUTE}/${following_address}/${follower_address}`)}} 
                                    className="flex flex-col items-center">
                                <div className="bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky text-xs font-normal font-default">Chat</div>
                            </div>
                            <div onClick={() => setUnfollowOpen(true)}  className="flex flex-col items-center hover:cursor-pointer">
                                <div className="bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <SlUserUnfollow className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky text-xs font-normal font-default">Unfollow</div>
                            </div>
                            <UnfollowDrawer unfollowOpen={unfollowOpen} onUnfollowOpenChange={onUnfollowOpenChange} onUnfollowConfirm={handleUnfollowClick}/>
                        </div>}
                    </div>
                </div>
            </div>
        
        </>
    )
}