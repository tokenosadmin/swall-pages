

import { ChevronRightIcon, ClipboardDocumentIcon, KeyIcon, PlusCircleIcon, ShareIcon, UsersIcon } from "@heroicons/react/24/outline";
import { ChatBubbleLeftEllipsisIcon } from "@heroicons/react/24/outline";
import * as Toast from '@radix-ui/react-toast';
import { fetchPost, getProfileKV } from "client";
import { CONTACT_FOLLOW_API_ROUTE, CONTACT_GET_FOLLOWING_LIST_API_ROUTE, CONTACT_UNFOLLOW_API_ROUTE, DEFAULT_PICTURE, MULTISIG_RETRIEVE_KV_ROUTE, PROFILE_GET_BY_EVENT_ID_API_ROUTE, PROFILE_RETRIEVE_KV_API_ROUTE } from "const";
import { useAtom } from "jotai";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next"
import { useEffect, useState } from "react";
import Image from "next/image";
import { QrCodeIcon } from "@heroicons/react/24/outline";
import router from "next/router";
import MyPostsGallery from "components/posts-gallery";
import MyChannelsGallery from "components/channels-gallery";
import { truncateMiddle } from "utils/truncate";
import { SlUserFollow } from "react-icons/sl";
import { ravenAtom } from "atoms";
import axios from "axios";
import { getNostrKV } from "client/nostr";



export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    let following_address = slug
    const swall = context.query.swall;
    // console.log('in contact details' + swall)
    // console.log('in contact details' + slug)
    let event_id = slug
    let nostrRes = await getNostrKV(following_address)
    let following_profile = null
    let profileRes = await getProfileKV(following_address, nostrRes.pub)
    if (profileRes) {
        following_profile = profileRes
    }

    return { props: { following_address, following_profile } };
}

export default withZkLoginSessionRequired( ({session, following_address, following_profile}
    : {session: any, following_address: string, following_profile: any}  ) => {
        // console.log('in contact details' + JSON.stringify(followingProfile))
        const { user } = session
        const [raven] = useAtom(ravenAtom)
        //const [profile, setProfile] = useState<any>(null)
        const [follower_address, setFollowerAddress] = useState<string>('')
        const [follower_profile, setFollowerProfile] = useState<any>(null)
        const [pubCopy, setPubCopy] = useState<boolean>(false)

        useEffect(() => {
            //console.log('in contact details' + swall)
            axios.post(`${MULTISIG_RETRIEVE_KV_ROUTE}`, {
                wallet: user.wallet
            }).then((res: any) => {
                console.log(res.data)
                setFollowerAddress(res.data)
                axios.post(`${PROFILE_RETRIEVE_KV_API_ROUTE}`, {
                    multisig: res.data
                }).then((res: any) => {
                    console.log(res.data)
                    setFollowerProfile(res.data)
                })
            })
        }, [])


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

        const handleUnFollowClick = async () => {
            console.log('in handle unfollow click')
            // get follower list
            let following_list = await fetchPost(`${CONTACT_GET_FOLLOWING_LIST_API_ROUTE}`, {
                multisigAddress: following_address
            })

            console.log(following_list)
            let tags = following_list.filter((item: any) => item !== following_profile.pubkey)

            // create follow event
            let event = await raven?.follow(tags)

            // insert into contact table
            let contact = {
                following_multisig_address: following_address,
                following_pubkey: following_profile.pubkey,
                follower_pubkey: follower_profile.pubkey,
                follower_multisig_address: follower_address,
                follower_current_address: user.wallet,
                event_id: event?.id,
                status: 'INACTIVE',
                updated_at: new Date()  
            }
            let contactRes = await fetchPost(`${CONTACT_UNFOLLOW_API_ROUTE}`, contact)
            console.log(contactRes)
        }

        return (
            <div className="w-screen h-auto relative overflow-auto">
                <div className="h-fit bg-white">
                    <div className="flex justify-center">
                        <div className="text-center text-violet-950 text-lg font-bold font-default leading-snug pt-2 w-full relative">
                            Contact Details
                        </div>
                    </div>
                    <div className="flex flex-col justify-center items-center gap-y-2">
                        <div className="w-20 h-20 rounded-full bg-gray-200 mt-4">
                            {follower_profile ? <Image src={follower_profile.avatar} width={500} height={500}  className="rounded-full" alt="profile"/> 
                                : 
                            <Image src={DEFAULT_PICTURE} width={500} height={500}  className="rounded-full" alt="profile"/>
                            }
                        </div>
                        <div onClick={() => window.location.href='/profile/qr'} className="flex items-center">
                            <span className="w-7 h-7 text-violet-950"><QrCodeIcon/></span>
                        </div>
                        <div className="text-center text-violet-950 text-xl font-bold font-default">{follower_profile?.full_name}</div>
                        <div className="text-center text-violet-950 text-xs font-normal font-default">{follower_profile?.status}</div>
                        <div className="text-center text-violet-950 text-xs font-normal font-default">{follower_profile?.website}</div>
                        <div className="text-center text-violet-950 text-xs font-normal font-default">Joined Nostr {follower_profile?.joined}</div>
                        <div className="flex justify-between w-full px-5">
                            <div className="flex items-center">
                                <div className="w-3 h-3 text-purpple"><KeyIcon/></div>
                                <div className="text-purpple text-xs font-bold font-default">
                                    Public key
                                </div>
                            </div>
                            <div className="flex justify-end items-center relative">
                                <Toast.Provider swipeDirection="up">
                                    <div onClick={handlePubCopyClick} className="text-violet-950 w-5 h-5 flex items-center">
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
                        <div className="w-full px-5">
                            <div className="bg-violet-950 h-auto rounded-2xl flex items-center py-2 justify-center">
                                <span className="text-center text-white text-xs font-normal font-default leading-3 px-2">{truncateMiddle(following_profile.pubkey, 20, '......')}</span>
                            </div>
                        </div>
                        <div className="w-screen px-4 flex justify-evenly items-center my-2">
                            <div className="flex flex-col items-center">
                                <div className="bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-white text-xs font-normal font-default">Chat</div>
                            </div>
                            <div onClick={() => router.push('/channel/explore')} className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-amber-400 rounded-full h-10 w-10 flex justify-center items-center">
                                    <SlUserFollow className="h-6 w-6 text-white"/>
                                </div>
                                <div onClick={handleUnFollowClick} className="text-white group-hover:text-amber-400 text-xs font-normal font-default">
                                    UnFollow
                                </div>
                            </div>
                            {/* <div onClick={() => router.push('/channel/create')} className="flex flex-col items-center">
                                <div className="bg-sky rounded-full h-10 w-10 flex items-center justify-center">
                                    <PlusCircleIcon className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-white text-xs font-normal font-default">Add Channel</div>
                            </div>
                            <div onClick={() => window.location.href='/profile/invite'} className="flex flex-col items-center">
                                <div className="bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <ShareIcon className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-white text-xs font-normal font-default">Invite Friends</div>
                            </div> */}
                        </div>
                    </div>
                </div>
                <div className="h-auto bg-white w-screen px-4">
                    <div className="text-purpple text-base font-bold font-default">About Me</div>
                    <div className="text-sky text-sm font-normal font-default h-24">
                        {following_profile?.bio}
                    </div>
                    <div className="flex justify-between">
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
                    <MyChannelsGallery multisigAddress={follower_address}/>
                </div>
            </div>
        )
    }
)