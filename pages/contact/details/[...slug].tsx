

import { ArrowLeftIcon, ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import { ChatBubbleLeftEllipsisIcon } from "@heroicons/react/24/outline";
import * as Toast from '@radix-ui/react-toast';
import { fetchPost, getProfileKV } from "client";
import { CHAT_DM_ROUTE, CONTACT_EXPLORE_ROUTE, CONTACT_FOLLOW_API_ROUTE, CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE, CONTACT_GET_FOLLOWING_LIST_API_ROUTE, CONTACT_MUTATE_API_ROUTE, CONTACT_UNFOLLOW_API_ROUTE, DEFAULT_PICTURE, FOLLOW_STATUS, MULTISIG_RETRIEVE_KV_ROUTE, PROFILE_GET_BY_EVENT_ID_API_ROUTE, PROFILE_RETRIEVE_KV_API_ROUTE } from "const";
import { useAtom } from "jotai";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next"
import { Fragment, useEffect, useState } from "react";
import Image from "next/image";
import { QrCodeIcon } from "@heroicons/react/24/outline";
import router from "next/router";
import { truncateMiddle } from "utils/truncate";
import { SlUserFollow, SlUserUnfollow } from "react-icons/sl";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import { ravenAtom } from "atoms";
import { nip19 } from "nostr-tools";
import ContactChannelsList from "components/contact-channels-list";
import ContactPostsList from "components/contact-posts-list";
import Loading from "components/loading";
import FollowDrawer from "~/components/follow-drawer";
import IconButton from "~/components/ui/icon-button";
import BottomNav from "~/components/nav/BottomNav";
import moment from "moment-timezone";
import QRShareDrawer from "~/components/qr-share-drawer";
import { SHARE_HOST } from "~/lib/api/move";
import UnfollowDrawer from "~/components/unfollow-drawer";
import ContactSummary from "~/components/contact-summary";

const tabs = [
    {id: 0, name: 'Posts'},
    {id: 1, name: 'Channels'},
]


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    // let following_pubkey = slug[0]
    let following_address = slug[0]
    //let follower_address = slug[1]
    let following_profile = null
    //let follower_profile = null
    let followingProfileRes = await getProfileKV(following_address)
    if (followingProfileRes) {
        following_profile = followingProfileRes
    }
    // let followerProfileRes = await getProfileKV(follower_address)
    // if (followerProfileRes) {
    //     follower_profile = followerProfileRes
    // }

    return { props: { following_address, following_profile} };
}

export default withZkLoginSessionRequired( ({session, following_address, following_profile}
    : {session: any, following_address: string, following_profile: any }  ) => {

        const { user } = session

        const [follower_address, setFollowerAddress] = useState<string>('')
        const [follower_profile, setFollowerProfile] = useState<any>(null)
        const [isLoading, setIsLoading] = useState<boolean>(true)
        const [isFollowing, setIsFollowing] = useState<boolean>(false)
        const [pubCopy, setPubCopy] = useState<boolean>(false)
        const [activeIndex, setActiveIndex] = useState(0)
        const [followOpen, setFollowOpen] = useState(false)
        const [unfollowOpen, setUnfollowOpen] = useState(false)
        const [QRshareOpen, setQRshareOpen] = useState(false)
        const [link, setLink] = useState<string>('')
        const [raven] = useAtom(ravenAtom)

        useEffect(() => {
            const getData = async () => {   
                let multisig = await fetchPost(`${MULTISIG_RETRIEVE_KV_ROUTE}`, {
                    wallet: user.wallet
                })
                console.log('follower address', multisig)
                setFollowerAddress(multisig)
                setLink(`${SHARE_HOST}/${following_address}`)
               // let nostrRes = await getNostrKV(multisig)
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
            }
            getData()
            setIsLoading(false)
        }, [following_address])

        useEffect(() => {
            const getData = async () => {
                let multisig = await fetchPost(`${MULTISIG_RETRIEVE_KV_ROUTE}`, {
                    wallet: user.wallet
                })
                console.log('multisig', multisig)
                let profileRes = await getProfileKV(multisig)
                setFollowerProfile(profileRes)
                let following = await fetchPost(`${CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE}`, {
                    follower_multisig_address: follower_address,
                    following_multisig_address: following_address
                })
                console.log('following', following)
                if (following) {
                    setIsFollowing(true)
                }
            }
            getData()
        }, [follower_address])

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
                created_at: new Date(),
                updated_at: new Date()  
            }
            let contactRes = await fetchPost(`${CONTACT_FOLLOW_API_ROUTE}`, contact)
            setIsFollowing(true)
        }

        const handleUnfollowClick = async () => {
            console.log('in handle unfollow click')
            // Get current follow event
            // let followDBRes = await fetchPost(`${CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE}`, {
            //     follower_multisig_address: follower_address,
            //     following_multisig_address: following_address
            // })

            // Delete old follow event
            //await raven?.deleteEvents([followDBRes.event_id])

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
                updated_at: new Date()
            }
            await fetchPost(`${CONTACT_UNFOLLOW_API_ROUTE}`, contact)
            setIsFollowing(false)
        }

        const onFollowOpenChange = (open: boolean) => {
            setFollowOpen(open)
        }

        const onUnfollowOpenChange = (open: boolean) => {
            setUnfollowOpen(open)
        }

        if (isLoading) {
            return <Loading text="Loading contact..." />
        }

        return (
            <div className="w-screen h-auto relative overflow-auto">
                {/* <div className="h-fit bg-white">
                    <div className="grid grid-cols-3 px-2 pt-2">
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
                    </div>
                    <div className="flex flex-col justify-center items-center gap-y-2">
                        <div className="w-20 h-20 rounded-full bg-gray-200 mt-4">
                            {following_profile ? <Image src={following_profile.avatar} width={500} height={500}  className="rounded-full" alt="profile"/> 
                                : 
                            <Image src={DEFAULT_PICTURE} width={500} height={500}  className="rounded-full" alt="profile"/>
                            }
                        </div>
                        <div onClick={() => setQRshareOpen(true)} className="flex items-center">
                            <span className="w-7 h-7 text-violet-950"><QrCodeIcon/></span>
                        </div>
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
                            {!isFollowing &&  
                            <>
                                <div className="flex flex-col items-center hover:cursor-pointer">
                                    <IconButton onClick={() => setFollowOpen(true)}>
                                        <SlUserFollow className="h-6 w-6 text-white"/>
                                    </IconButton>
                                    <div className="text-sky text-xs font-normal font-default">Follow</div>
                                </div>
                                <FollowDrawer followOpen={followOpen} onFollowOpenChange={onFollowOpenChange} onFollowConfirm={handleFollowClick}/>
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
                </div> */}
                <div className="h-fit bg-white">
                    <div className="grid grid-cols-3 px-2 pt-2">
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
                    </div>
                    <ContactSummary following_address={following_address} following_profile={following_profile} 
                        follower_address={follower_address} follower_profile={follower_profile} user={user}/>
                </div>
                <div className="h-auto bg-white w-screen px-4 pb-20">
                    <div className="text-purpple text-base font-bold font-default">About Me</div>
                    <div className="text-sky text-sm font-normal font-default py-4 break-words">
                        {following_profile?.bio}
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
                                            <ContactPostsList multisigAddress={following_address} />
                                        </div>
                                    }
                                    {tab.id == 1 && (
                                        <div>
                                            <ContactChannelsList multisigAddress={following_address} />
                                        </div>
                                    )}
                                </TabPanel>
                            ))}
                        </TabPanels>
                    </TabGroup>
                </div>
                <BottomNav index={0} user={null} />
            </div>
        )
    }
)