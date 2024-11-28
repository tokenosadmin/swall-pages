import { LinkIcon } from "@heroicons/react/24/outline";
import { CircularProgress } from "@mui/material";
import { ArrowLeftIcon, DocumentDuplicateIcon } from "@heroicons/react/24/outline";
import { keysAtom, profileAtom, ravenAtom } from "atoms";
import { useAtom } from "jotai";
import { RavenEvents } from "raven/raven";
import { useEffect, useState } from "react";
import { Profile } from "types";
import * as Toast from '@radix-ui/react-toast';
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { getProfileKV } from "client";
import { getNostrKV } from "client/nostr";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    // let redirectTo = ''
    // if ( context.query.redirectTo ) {
    //   redirectTo = context.query.redirectTo as string
    //   console.log('in redirect redirectTo ' + redirectTo)
    // }
    
    let multisigAddress = slug
    let nostr = await getNostrKV(slug)
    let existingProfile = await getProfileKV(multisigAddress, nostr.pub)

    return { props: { multisigAddress, nostr: nostr, existingProfile: existingProfile } };
}

export default withZkLoginSessionRequired( ({session, multisigAddress, nostr, existingProfile} 
    : {session: any, multisigAddress: string, nostr: any, existingProfile: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [profile, setProfile] = useAtom(profileAtom);
    const [keys] = useAtom(keysAtom);
    const [raven] = useAtom(ravenAtom);
    const [loading, setLoading] = useState(true)
    const [avatar, setAvatar] = useState('')
    const [linkCopy, setLinkCopy] = useState(false)

    const handleLinkCopyClick = () => {
        navigator.clipboard.writeText('') // Write text to clipboard
          .then(() => {
            //console.log("Text copied to clipboard:", address);
            setLinkCopy(true);
          })
          .catch(err => {
            console.error("Failed to copy text: ", err);
            setLinkCopy(false)
            // alert("Failed to copy text. Please try again.");
          });
    };

    const handleProfileUpdate = (data: Profile[]) => {
        console.log('in profile handleProfileUpdate', data);

         const profile = data.find(x => x.creator === nostr.pub);
         if (profile) {
            setProfile(profile);
            setAvatar(profile.avatar)
         }
         setLoading(false)
     }
 
     useEffect(() => {
         raven?.removeListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
         raven?.addListener(RavenEvents.ProfileUpdate, handleProfileUpdate);

         return () => {
             raven?.removeListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
         }
     }, [raven, profile]);

    if (loading) {
        return <div className="flex justify-center items-center"><CircularProgress/></div>
    }
    return (
        <div className="w-screen h-screen bg-purpple overflow-auto">
            <div className="text-center text-white text-lg font-bold font-default leading-snug pt-2 w-full relative">
                    Invite Friends
                <div onClick={() => window.location.href = `/profile/${multisigAddress}`} className="text-white absolute bottom-0 left-2">
                    <ArrowLeftIcon className="w-6 h-6"/>
                </div>
            </div>
            <div className="flex flex-col items-center justify-center">
                <img src={avatar} className="w-16 h-16 rounded-full mt-5"></img>
                <div className="bg-yellow rounded-3xl w-80 h-44 mt-2">
                    <div className="flex items-center justify-center border-b-2">
                        <img src='/images/swall.png' className="w-1/3 px-2 py-4"/>
                        <div className="text-purpple text-base font-semibold font-default py-3 border-l-2 px-2">
                            Unleash your creativity, earn $$$+++, and watch the funniest meme channels with SWALL!
                        </div>
                    </div>
                    <div className="flex gap-x-2 items-center justify-center">
                        <img src={avatar} className="w-9 h-9 rounded-full my-2"/>
                        <div className="text-purpple text-xs font-normal font-default">Join my channel for exclusive content and <br/>a fun, engaging community!</div>
                    </div>
                </div>
                <div className="flex justify-between items-center w-screen px-10 mt-2 relative">
                    <div className="flex items-center gap-x-1">
                        <div className="w-4 h-4 text-white">
                            <LinkIcon/>
                        </div>
                        <div className="text-white text-sm font-bold font-default">
                            Link
                        </div>
                    </div>
                    {/* <div className="text-white w-5 h-5">
                        <CopyIcon/>
                    </div> */}
                    <Toast.Provider swipeDirection="up">
                        <div className="flex justify-end">
                            <div onClick={handleLinkCopyClick} className="text-white text-center w-5 h-5">
                                <DocumentDuplicateIcon/>
                            </div>
                            <Toast.Root         
                                open={linkCopy}
                                onOpenChange={setLinkCopy} duration={3000} className='absolute bottom-10 right-10 flex gap-x-2 items-center shadow-lg bg-sky text-white rounded-xl'>
                                <Toast.Description className='font-bold px-2 py-1 text-center w-32'>
                                    <div>Link copied</div>
                                </Toast.Description>
                            </Toast.Root>
                            <Toast.Viewport />
                        </div>
                    </Toast.Provider>
                </div>
                <div className="w-screen px-10">
                    <div className="bg-yellow h-auto rounded-2xl flex items-center justify-center">
                        <span className="text-purpple text-xs font-normal font-default leading-3 px-2 py-2">https://s.swall.xyz/rwswallet88</span>
                    </div>
                </div>
                <div className="flex flex-col items-center justify-center mt-10">
                    <div className="text-center text-white text-xs font-normal font-default">
                        Share this invite link with your friends and family to <br/> unlock more rewards.
                    </div>
                    <button className="bg-sky px-32 py-2 rounded-lg mt-2">
                        <span className="text-center text-white text-base font-bold font-default">Share</span>
                    </button>
                </div>
                <div className="mt-4">
                    <div className="text-center text-white text-xs font-normal font-default">
                        Your friends are here. Follow them now and join the fun!
                    </div>
                    <div className="border-white border-2 rounded-3xl h-auto">
                        <div className="flex items-center">
                            <div className="border-r-2 border-white p-2">
                                <div className="flex flex-col items-center">
                                    <div className="bg-yellow w-11 h-11 rounded-full"></div>
                                    <div className="text-center text-white text-sm font-normal font-default">Follow Contacts</div>
                                </div>
                            </div>
                            <div className="flex gap-x-2 px-1 items-center">
                                <div className="bg-yellow w-10 h-10 rounded-full"></div>
                                <div className="bg-yellow w-10 h-10 rounded-full"></div>
                                <div className="bg-yellow w-10 h-10 rounded-full"></div>
                                <div className="bg-yellow w-10 h-8 rounded-lg flex items-center justify-center">
                                    <span className="text-sm font-normal font-default leading-tight">+188</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
})