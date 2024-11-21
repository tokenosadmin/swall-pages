import { CircularProgress } from "@mui/material";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { keysAtom, profileAtom, ravenAtom } from "atoms";
import { useAtom } from "jotai";
import { RavenEvents } from "raven/raven";

import { useEffect, useState } from "react";
import QRCode from "react-qr-code";
import { Profile } from "types";
import { getNostrKV } from "client/nostr";
import { getProfileKV } from "client";
import { GetServerSideProps } from "next";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { DEFAULT_AVATAR, PROFILE_DETAILS_ROUTE } from "const";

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

    const [profile, setProfile] = useAtom(profileAtom);
    const [avatar, setAvatar] = useState('')
    const [keys] = useAtom(keysAtom)
    const [loading, setLoading] = useState(true)
    const [raven] = useAtom(ravenAtom);

    const handleProfileUpdate = (data: Profile[]) => {
        console.log('in profile handleProfileUpdate', data);
        
        const profile = data.find(x => x.creator === keys!.pub);
        if (profile) {
             setProfile(profile);
             setAvatar(profile.avatar)
        }
         setLoading(false)
     }
 
     useEffect(() => {
         raven?.removeListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
         raven?.addListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
        //  if (!profile) {
        //      setTimeout(() => setLoading(false), 2000)
        //  }
         return () => {
             raven?.removeListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
             //setLoading(false)
         }
     }, [raven, profile]);

    if (loading) {
        return <div className="flex justify-center items-center"><CircularProgress/></div>
    }

    return (
            <div className="w-screen h-screen relative  bg-purpple">
                <div className="text-center text-white text-lg font-bold font-default leading-snug pt-2 w-full relative">
                    QR Code
                    <div onClick={() => window.location.href=`${PROFILE_DETAILS_ROUTE}/${multisigAddress}`} className="text-white absolute bottom-0 left-2">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                </div>
                <div className="flex flex-col items-center relative mt-20">
                    {avatar && <img src={avatar} alt="avatar" className="w-16 h-16 bg-yellow rounded-full absolute -top-12"/>}
                    {!avatar && <img src={DEFAULT_AVATAR} className="w-16 h-16 bg-yellow rounded-full absolute -top-12"/>}
                    {/* <img src={avatar} className="w-16 h-16 bg-yellow rounded-full absolute -top-12"/> */}
                    <div className="w-80 h-80 rounded-2xl bg-white flex items-center justify-center">
                        <QRCode value="test" className="p-6 w-72 h-72" />
                    </div>
                </div>
                <div className="flex flex-col items-center justify-center mt-10">
                    <div className="text-center text-white text-xs font-normal font-default">
                        Share this QR code with your friends and family.
                    </div>
                    <button className="bg-sky px-32 py-2 rounded-lg mt-2">
                        <span className="text-center text-white text-base font-bold font-default">Share</span>
                    </button>
                </div>
            </div>
    )
})