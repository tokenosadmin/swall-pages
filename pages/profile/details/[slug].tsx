import { useAtom } from "jotai";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { keysAtom, profileAtom, ravenAtom } from "atoms";
import { ChatBubbleLeftEllipsisIcon, ChevronRightIcon, EyeIcon, 
    EyeSlashIcon, KeyIcon, PencilSquareIcon, PlusCircleIcon, 
    QrCodeIcon, ShareIcon, UsersIcon, ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import BottomNav from "components/nav/BottomNav";
import * as Toast from '@radix-ui/react-toast';
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { nip19 } from "nostr-tools";
import axios from "axios";
import { truncateMiddle } from "utils/truncate";
import { GetServerSideProps } from "next";
import { getProfileKV } from "client";
import { getNostrKV } from "client/nostr";
import Image from 'next/image'
import MyPostsGallery from "components/posts-gallery";
import { LuTv } from "react-icons/lu";
import { CHANNEL_CREATE_ROUTE, CHANNEL_EXPLORE_ROUTE, CHANNEL_OVERVIEW_ROUTE, CONTACT_MY_ROUTE, POST_CHANNEL_ROUTE, PROFILE_EDIT_ROUTE, PROFILE_INVITE_ROUTE } from "const";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    let myAddress = slug
    let nostr = await getNostrKV(myAddress)
    let existingProfile = await getProfileKV(myAddress)

    return { props: { myAddress, existingProfile: existingProfile } };
}

export default withZkLoginSessionRequired( ({session, myAddress, existingProfile} 
    : {session: any, myAddress: string, existingProfile: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [profile, setProfile] = useAtom(profileAtom);
    const [loading, setLoading] = useState(true)
    const [pub, setPub] = useState('')
    const router = useRouter()
    //let pub = ''
    // if (nostr && nostr.pub) {
    //     pub = nip19.npubEncode(nostr.pub)
    // }

   
    // const handlePrivCopyClick = () => {
    //     navigator.clipboard.writeText(nostr.priv) // Write text to clipboard
    //       .then(() => {
    //         //console.log("Text copied to clipboard:", address);
    //         setPrivCopy(true);
    //       })
    //       .catch(err => {
    //         console.error("Failed to copy text: ", err);
    //         setPrivCopy(false)
    //         // alert("Failed to copy text. Please try again.");
    //       });
    // };

    // const handlePubCopyClick = () => {
    //     navigator.clipboard.writeText(pub) // Write text to clipboard
    //       .then(() => {
    //         //console.log("Text copied to clipboard:", address);
    //         setPubCopy(true);
    //       })
    //       .catch(err => {
    //         console.error("Failed to copy text: ", err);
    //         setPubCopy(false)
    //         // alert("Failed to copy text. Please try again.");
    //       });
    // };

    useEffect(() => {
        if (existingProfile) {
            console.log(existingProfile)
            setProfile(existingProfile)
            setPub(nip19.npubEncode(existingProfile.pubkey))
        }
        setLoading(false)
       
    }, [])

    return (
    <div className="w-screen h-screen relative overflow-auto">
        {/* {JSON.stringify(profile)} */}
        <div className="h-fit bg-purpple">
            <div className="flex justify-between">
                <div className="text-center text-white text-lg font-bold font-default leading-snug pt-2 w-full relative">
                    Profile
                    {/* <PencilSquareIcon className="text-white absolute bottom-0 right-10"/> */}
                    <div onClick={() => window.location.replace(`${PROFILE_EDIT_ROUTE}`)} className="text-white absolute top-2 right-3">
                        <PencilSquareIcon className="w-6 h-6"></PencilSquareIcon>
                    </div>
                </div>
            </div>
            <div className="flex flex-col justify-center items-center gap-y-2">
                <div className="w-20 h-20 rounded-full bg-gray-200 mt-4 overflow-hidden">
                    {existingProfile ? <Image src={existingProfile.avatar} width={500} height={500}  className="rounded-full" alt="profile"/> 
                        : 
                    <Image src='https://abs.twimg.com/sticky/default_profile_images/default_profile.png' width={500} height={500}  className="rounded-full" alt="profile"/>
                    }
                </div>
                <div onClick={() => window.location.href='/profile/qr'} className="flex items-center">
                    <span className="w-7 h-7 text-yellow"><QrCodeIcon/></span>
                </div>
                <div className="text-center text-yellow text-xl font-bold font-default">{existingProfile?.full_name}</div>
                <div className="text-center text-yellow text-xs font-normal font-default">{existingProfile?.status}</div>
                <div className="text-center text-yellow text-xs font-normal font-default">{existingProfile?.website}</div>
                <div className="text-center text-yellow text-xs font-normal font-default">Joined Nostr {existingProfile?.joined}</div>
                <div className="w-screen px-4 flex justify-evenly items-center my-5">
                    <div onClick={() => window.location.replace(`${CONTACT_MY_ROUTE}`)} className="flex flex-col items-center">
                        <div className="bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                            <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-white"/>
                        </div>
                        <div className="text-white text-xs font-normal font-default">Lest's chat</div>
                    </div>
                    <div onClick={() => window.location.replace(`${CHANNEL_EXPLORE_ROUTE}`)} className="group flex flex-col items-center">
                        <div className="bg-sky group-hover:bg-amber-400 rounded-full h-10 w-10 flex justify-center items-center">
                            <UsersIcon className="h-6 w-6 text-white"/>
                        </div>
                        <div className="text-white group-hover:text-amber-400 text-xs font-normal font-default">Explore Channels</div>
                    </div>
                    <div onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}`)} className="flex flex-col items-center">
                        <div className="bg-sky rounded-full h-10 w-10 flex items-center justify-center">
                            <LuTv className="w-6 h-6 text-white"/>
                        </div>
                        <div className="text-white text-xs font-normal font-default">Add Channel</div>
                    </div>
                    <div onClick={() => window.location.replace(`${PROFILE_INVITE_ROUTE}`)} className="flex flex-col items-center">
                        <div className="bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                            <ShareIcon className="h-6 w-6 text-white"/>
                        </div>
                        <div className="text-white text-xs font-normal font-default">Invite Friends</div>
                    </div>
                </div>
            </div>
        </div>
        <div className="h-auto bg-white w-screen px-4 pb-20">
            <div className="text-purpple text-base font-bold font-default">About Me</div>
            <div className="text-sky text-sm font-normal font-default h-24">
                {profile?.bio}
            </div>
            <div className="flex justify-between">
                <div className="text-purpple text-base font-bold font-default">My Posts</div>
                <div onClick={() => window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}`)} className="flex group items-center">
                    <div className="text-sky text-sm font-default group-hover:text-blue-500">View All</div>
                    <div className="text-sky text-sm font-default flex items-center  group-hover:text-blue-500">
                        <ChevronRightIcon className='w-4 h-4 text-sky'/>
                    </div>
                </div>
            </div>
            <MyPostsGallery myAddress={myAddress}/>
        </div>
        <BottomNav index={3} user={user}/>
    </div>
    )
})