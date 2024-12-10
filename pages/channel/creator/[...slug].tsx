import React,{ Fragment, useEffect, useState } from "react";
import { checkRole, checkShareKeyExistsKV, createShareKV, fetchPost, getChannelByEventId, getChannelKV, getContactByAddressIdentifier, getLicenseByChannel, getLicenseTotal, getLicenseTotalKV, getMemberByAddressIdentifier, getMemberTotal, getMemberTotalKV, getProfileKV } from "client";
import { getNostrKV } from "client/nostr";
import Image from "next/image";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { ArrowLeftIcon, ChatBubbleLeftEllipsisIcon, ChevronRightIcon, ClipboardDocumentIcon, EllipsisVerticalIcon, KeyIcon, MagnifyingGlassIcon, QrCodeIcon} from "@heroicons/react/24/outline";
import { IoShareSocialOutline } from "react-icons/io5";
import { AiOutlinePlus } from "react-icons/ai";
import { FaBookmark, FaPlus, FaRegBookmark } from "react-icons/fa6";
import * as Popover from '@radix-ui/react-popover';
import { GetServerSideProps } from "next"
import { useRouter } from "next/router";
import { useAtom } from "jotai";
import { ravenAtom } from "atoms";
import BottomNav from "components/nav/BottomNav";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import { TbLicense } from "react-icons/tb";
import { HiMiniUserGroup } from "react-icons/hi2";
import { SlUserFollow, SlUserUnfollow} from "react-icons/sl";
import * as Toast from '@radix-ui/react-toast';
import { CHANNEL_CREATE_ROUTE, CHANNEL_DETAILS_ROUTE, CHAT_DM_ROUTE, CONTACT_FOLLOW_API_ROUTE, CONTACT_GET_FOLLOWERS_LIST_API_ROUTE, CONTACT_GET_FOLLOWING_LIST_API_ROUTE, 
    CONTACT_UNFOLLOW_API_ROUTE, DEFAULT_PICTURE, PROFILE_QR_ROUTE } from "const";
import { truncateMiddle } from "utils/truncate";
import { customAlphabet } from 'nanoid'
import MyPostsGallery from "components/posts-gallery";
import MyChannelsGallery from "components/channels-gallery";
import ContactPostsList from "components/contact-posts-list";
import ContactChannelsList from "components/contact-channels-list";
import { nip19 } from "nostr-tools";
import { getMultisigKV } from "client/multisig";
import { API_HOST } from "lib/api/move";
import { SHARE_HOST } from "lib/api/move";
import ShareDrawer from "components/share-drawer";

const tabs = [
    {id: 0, name: 'Posts'},
    {id: 1, name: 'Channels'},
]

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    
    let channel_id = slug[0]
    let owner = slug[1]
    let isMember = false
    let isFollowing = false
    // console.log('in creator bio ' + channel_id)
    // console.log('in creator bio ' + multisigAddress)
    let nostr = await getNostrKV(owner)
    let channel = await getChannelKV(owner, channel_id)
    let creator = await getProfileKV(owner)

    let memberTotal = await getMemberTotalKV(channel_id)
    let licenseTotal = await getLicenseTotalKV(channel_id)

    return { props: { owner: owner, channel: channel, 
        creator: creator, memberTotal: memberTotal, licenseTotal: licenseTotal, } };
}



export default withZkLoginSessionRequired( ({session, owner, channel, creator,
     memberTotal, licenseTotal} 
    : {session: any, owner: string, channel: any, creator: any, 
        memberTotal: any, licenseTotal: any }) => {
        const { user, localSession } = session
        const [pubCopy, setPubCopy] = useState(false)
        const [loading, setLoading] = useState(true)
        const [raven] = useAtom(ravenAtom);
        const [following, setFollowing] = useState(false)
        const [follower_address, setFollowerAddress] = useState<string>('')
        const [follower_profile, setFollowerProfile] = useState<any>(null)
        const [nostr, setNostr] = useState<any>(null)
        const router = useRouter();
        const [activeIndex, setActiveIndex] = useState(0)
        const [link, setLink] = useState<string>('')
        const [shareOpen, setShareOpen] = useState(false)
       // console.log('in channel details ' + JSON.stringify(memberTotal) + ' ' + JSON.stringify(licenseTotal))

        let pub = ''
        let following_address = creator.multisig_address

        useEffect(() => {
            const getData = async () => {
                if (user.wallet) {
                    let multisigAddress = await getMultisigKV(user.wallet)
                    if (multisigAddress) {
                        setFollowerAddress(multisigAddress)
                    }
                    let nostr = await getNostrKV(multisigAddress)
                    //console.log('nostr', nostr)
                    if (nostr) {
                        setNostr(nostr)
                    }
                    let myProfile = await getProfileKV(multisigAddress)
                    if (myProfile) {
                        setFollowerProfile(myProfile)
                    }
                    let contact = await getContactByAddressIdentifier(multisigAddress, owner)
                    //console.log('contact', contact)
                    if (contact) {
                        setFollowing(true)
                    }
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

        const handleUnFollowClick = async () => {
            console.log('in handle unfollow click')
            // get follower list
            let followers_list = await fetchPost(`${CONTACT_GET_FOLLOWERS_LIST_API_ROUTE}`, {
                multisigAddress: following_address
            })

            console.log(followers_list)
            let new_followers_list = followers_list.filter((item: any) => item.follower_pubkey !== follower_profile.pubkey)
            console.log('new followers list', new_followers_list)
            let tags = []
            for (let i = 0; i < new_followers_list.length; i++) {
                let tag = ['p', new_followers_list[i].follower_pubkey, 'wss://balancer.swall.xyz', follower_profile.full_name]
                tags.push(tag)
            }
            // create follow event
            let event = await raven?.follow(tags)
            console.log(event)

            // insert into contact table
            let contact = {
                following_multisig_address: following_address,
                following_pubkey: creator.pubkey,
                follower_pubkey: nostr.pub,
                follower_multisig_address: follower_address,
                follower_current_address: user.wallet,
                event_id: event?.id,
                status: 'INACTIVE',
                updated_at: new Date()  
            }
            let contactRes = await fetchPost(`${CONTACT_UNFOLLOW_API_ROUTE}`, contact)
            console.log(contactRes)
            setFollowing(false)
        }

        const handleFollowClick = async () => {
            let tags = []
            // get follower list
            let followers_list = await fetchPost(`${CONTACT_GET_FOLLOWERS_LIST_API_ROUTE}`, {
                multisigAddress: following_address
            })
            //console.log('followers list', followers_list)
            tags.push(['p', follower_profile.pubkey, 'wss://balancer.swall.xyz', follower_profile.full_name])
            for (let i = 0; i < followers_list.length; i++) {
                let follower_pubkey = followers_list[i]
                console.log('following pubkey', follower_pubkey)
                let tag = ['p', follower_pubkey.follower_pubkey, 'wss://balancer.swall.xyz', follower_profile.full_name]
                tags.push(tag)
                
            }
            let event = await raven?.follow(tags)

            let contact = {
                following_multisig_address: following_address,
                following_pubkey: creator.pubkey,
                follower_pubkey: nostr.pub,
                follower_multisig_address: follower_address,
                follower_current_address: user.wallet,
                event_id: event?.id,
                status: 'ACTIVE',
                created_at: new Date(),
                updated_at: new Date()  
            }
            let contactRes = await fetchPost(`${CONTACT_FOLLOW_API_ROUTE}`, contact)
            setFollowing(true)
        }
    
        const handleShareClick = async () => {
            // console.log('in handle share click')
             let keyExists = await checkShareKeyExistsKV(follower_address, channel.event_id)
             if (keyExists && keyExists.length > 0) {
                 let key = keyExists[0]
                 console.log('key', key)
                 if (key) {
                     let code = key.split(':')[2]
                     let sharedLink = `${SHARE_HOST}/${code}`
                     setLink(sharedLink)
                     setShareOpen(true)
                 }
             } else {
                 const nanoid = customAlphabet(
                     '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
                     6
                 )
                 let shareID = nanoid()
                 let sharedLink = `${SHARE_HOST}/${shareID}`
                 let originalLink = `${API_HOST}${CHANNEL_DETAILS_ROUTE}/${channel.event_id}/${follower_address}`
                 let result = await createShareKV(follower_address, channel.event_id, shareID, originalLink)
                 console.log('result', result)
                 setLink(sharedLink)
                 setShareOpen(true)
             }
         }

        return (
            <div className="w-screen h-auto">
                <div className="grid grid-cols-3 p-2">
                    <div onClick={() => router.back()} className="text-white text-sm font-bold font-default leading-snug grid-cols-1">
                        <ArrowLeftIcon className="w-6 h-6 text-sky"/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug grid-cols-1">{channel.channel_name}</div>
                    <div className="flex justify-end items-center">
                        <div className="flex gap-x-2 items-center grid-cols-1">
                            <div onClick={() => router.push(CHANNEL_CREATE_ROUTE)} className="flex">
                                <AiOutlinePlus className="w-6 h-6 text-sky"/>  
                            </div>
                            <div onClick={handleShareClick} className="flex">
                                <IoShareSocialOutline  className="w-6 h-6 text-sky"/>  
                            </div>
                            <ShareDrawer shareOpen={shareOpen} onShareOpenChange={setShareOpen} link={link}/>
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
                                        <div onClick={() => window.location.replace(`${CHANNEL_DETAILS_ROUTE}/${channel.event_id}/${owner}`)} className="border-b border-white">
                                            <div className="text-white font-default font-semibold text-base p-2">About Channel</div>
                                        </div>
                                        {/* <div className="text-white font-default font-semibold text-base px-2 py-1">Creator Bio</div> */}
                                    </Popover.Content>
                                </Popover.Portal>
                            </Popover.Root>  
                        </div>
                    </div>
                </div>
                {/* <div className="bg-yellow h-40 w-full"> */}
                <img src={channel.banner} className="h-40 w-full"/>
                {/* </div> */}
                <div className="">
                    <div className="flex flex-col h-auto px-2 overflow-aut0 bg-yellow pb-2">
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
                    </div>
                </div>
                <div className="h-fit bg-white relative">
                    <div className="flex flex-col justify-center items-center gap-y-2">
                        <div className="w-20 h-20 rounded-full bg-gray-200 mt-4">
                            {follower_profile ? <Image src={creator.avatar} width={500} height={500}  className="rounded-full" alt="profile"/> 
                                : 
                            <Image src={DEFAULT_PICTURE} width={500} height={500}  className="rounded-full" alt="profile"/>
                            }
                        </div>
                        <div onClick={() => window.location.replace(`${PROFILE_QR_ROUTE}/${creator.multisig_address}`)} className="flex items-center">
                            <span className="w-7 h-7 text-violet-950"><QrCodeIcon/></span>
                        </div>
                        <div className="text-center text-violet-950 text-xl font-bold font-default">{creator.full_name}</div>
                        <div className="text-center text-violet-950 text-xs font-normal font-default">{creator.status}</div>
                        <div className="text-center text-violet-950 text-xs font-normal font-default">{creator.website}</div>
                        <div className="text-center text-violet-950 text-xs font-normal font-default">Joined Nostr {creator.joined}</div>
                        <div className="flex justify-between w-full px-5">
                            <div className="flex items-center gap-x-2">
                                <div className="w-3 h-3 text-purpple"><KeyIcon/></div>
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
                                <span className="text-center text-white text-xs font-normal font-default leading-3 px-2">{truncateMiddle(nip19.npubEncode(creator.pubkey), 20, '......')}</span>
                            </div>
                        </div>
                        <div className="w-screen px-4 flex justify-evenly items-center my-2">
                            <div onClick={() => window.location.replace(`${CHAT_DM_ROUTE}/${creator.pubkey}/${creator.multisig_address}`)} className="flex flex-col items-center group">
                                <div className="bg-sky rounded-full h-10 w-10 flex justify-center items-center group-hover:bg-sky">
                                    <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-white text-xs font-normal font-default group-hover:text-sky">Chat</div>
                            </div>
                            {following ? (
                                <div onClick={handleUnFollowClick}  className="group flex flex-col items-center">
                                    <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                        <SlUserUnfollow className="h-6 w-6 text-white"/>
                                    </div>
                                    <div className="text-white group-hover:text-sky text-xs font-normal font-default">
                                        UnFollow
                                    </div>
                                </div>
                            ) : (
                                <div onClick={handleFollowClick}  className="group flex flex-col items-center">
                                    <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                        <SlUserFollow className="h-6 w-6 text-white"/>
                                    </div>
                                    <div className="text-white group-hover:text-sky text-xs font-normal font-default">
                                        Follow
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <div className="h-auto bg-white w-screen px-4 pb-20">
                    <div className="text-purpple text-base font-bold font-default">About Me</div>
                    <div className="text-sky text-sm font-normal font-default h-24">
                        {creator.bio}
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
                                    {tab.id == 0 && 
                                        <div>
                                            <ContactPostsList multisigAddress={owner} />
                                        </div>
                                    }
                                    {tab.id == 1 && (
                                        <div>
                                            <ContactChannelsList multisigAddress={owner} />
                                        </div>
                                    )}
                                </TabPanel>
                            ))}
                        </TabPanels>
                    </TabGroup>
                    {/* <div className="flex justify-between">
                        <div className="text-purpple text-base font-bold font-default">My Posts</div>
                        <div onClick={() => router.push('/channel/mychannels')} className="flex group items-center">
                            <div className="text-sky text-sm font-default group-hover:text-blue-500">View All</div>
                            <div className="text-sky text-sm font-default flex items-center  group-hover:text-blue-500">
                                <ChevronRightIcon className='w-4 h-4 text-sky'/>
                            </div>
                        </div>
                    </div>
                    <MyPostsGallery multisigAddress={following_address}/>
                    <div className="flex justify-between mt-5">
                        <div className="text-purpple text-base font-bold font-default">My Channels</div>
                        <div onClick={() => router.push('/channel/mychannels')} className="flex group items-center">
                            <div className="text-sky text-sm font-default group-hover:text-blue-500">View All</div>
                            <div className="text-sky text-sm font-default flex items-center  group-hover:text-blue-500">
                                <ChevronRightIcon className='w-4 h-4 text-sky'/>
                            </div>
                        </div>
                    </div>
                    <MyChannelsGallery multisigAddress={following_address}/> */}
                </div>
                <BottomNav index={2} user={null}/>
            </div>
        )
})  