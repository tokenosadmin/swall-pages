

import { ArrowLeftIcon, ChevronRightIcon, PlusCircleIcon, ShareIcon, UsersIcon } from "@heroicons/react/24/outline";
import { ChatBubbleLeftEllipsisIcon } from "@heroicons/react/24/outline";
import { ravenAtom } from "atoms";
import axios from "axios";
import { getProfileKV } from "client";
import { CONTACT_EXPLORE_ROUTE, PROFILE_GET_BY_EVENT_ID_API_ROUTE } from "const";
import { useAtom } from "jotai";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next"
import { useEffect, useState } from "react";
import Image from "next/image";
import { QrCodeIcon } from "@heroicons/react/24/outline";
import router from "next/router";
import MyPostsGallery from "components/posts-gallery";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    // const swall = context.query.swall;
    // console.log('in contact details' + swall)
    // console.log('in contact details' + slug)
    let pubkey = slug
    // let existingProfile = null
    // if (swall) {
    //     let profileRes = await getProfileKV(multisigAddress)
    //     if (profileRes) {
    //         existingProfile = profileRes
    //     }
    // } 


    
    return { props: { pubkey } };
}

export default withZkLoginSessionRequired( ({session, pubkey}
    : {session: any, pubkey: string}  ) => {

        const [raven] = useAtom(ravenAtom)
        const [profile, setProfile] = useState<any>(null)
        const [loading, setLoading] = useState<boolean>(true)

        useEffect(() => {

            raven?.fetchProfile(pubkey).then((profile: any) => {
                setProfile(profile)
                //console.log(profile)
                
            })
            setLoading(false)
        }, [raven])

        return (
            <div className="w-screen h-auto relative overflow-auto">
                <div className="h-fit bg-white">
                    <div className="flex justify-between items-center px-2 py-2">
                        <div onClick={() => router.replace(`${CONTACT_EXPLORE_ROUTE}/${pubkey}`)} className="text-white text-sm font-bold font-default leading-snug">
                            <ArrowLeftIcon className="w-6 h-6 text-sky"/>
                        </div>
                        <div className="text-center text-violet-950 text-lg font-bold font-default leading-snug pt-2 w-full relative">
                            Contact Details
                        </div>
                        <div>

                        </div>
                    </div>
                    <div className="flex flex-col justify-center items-center gap-y-2">
                        <div className="w-20 h-20 rounded-full bg-gray-200 mt-4">
                            {profile ? <Image src={profile.avatar} width={500} height={500}  className="rounded-full" alt="profile"/> 
                                : 
                            <Image src='https://abs.twimg.com/sticky/default_profile_images/default_profile.png' width={500} height={500}  className="rounded-full" alt="profile"/>
                            }
                        </div>
                        <div onClick={() => window.location.href='/profile/qr'} className="flex items-center">
                            <span className="w-7 h-7 text-yellow"><QrCodeIcon/></span>
                        </div>
                        <div className="text-center text-violet-950 text-xl font-bold font-default">{profile?.full_name}</div>
                        <div className="text-center text-violet-950 text-xs font-normal font-default">{profile?.status}</div>
                        <div className="text-center text-violet-950 text-xs font-normal font-default">{profile?.website}</div>
                        <div className="text-center text-violet-950 text-xs font-normal font-default">Joined Nostr {profile?.joined}</div>
                        <div className="w-screen px-4 flex justify-evenly items-center my-5">
                            {/* <div className="flex flex-col items-center">
                                <div className="bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-violet-950 text-xs font-normal font-default">Chat</div>
                            </div> */}
                            <div onClick={() => router.push('')} className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-amber-400 rounded-full h-10 w-10 flex justify-center items-center">
                                    <UsersIcon className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-violet-950 group-hover:text-amber-400 text-xs font-normal font-default">Invite</div>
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
                        {profile?.about}
                    </div>
                </div>
            </div>
        )
    }
)