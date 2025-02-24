import { CircularProgress } from "@mui/material";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { keysAtom, profileAtom, ravenAtom } from "atoms";
import { useAtom } from "jotai";
import { RavenEvents } from "raven/raven";

import { useEffect, useState } from "react";
import QRCode from "react-qr-code";
import { Profile } from "types";
import { getNostrKV } from "client/nostr";
import { checkShareKeyExistsKV, createShareKV, getProfileKV } from "client";
import { GetServerSideProps } from "next";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { CONTACT_SWALL_DETAILS_ROUTE, DEFAULT_AVATAR, PROFILE_DETAILS_ROUTE } from "const";
import { API_HOST, SHARE_HOST } from "lib/api/move";
import ShareDrawer from "components/share-drawer";
import { customAlphabet } from 'nanoid'
import FollowContacts from "components/follow-contacts";
import Loading from "components/loading";
export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
   
    let myAddress = slug
    let existingProfile = await getProfileKV(myAddress)

    return { props: { myAddress, existingProfile: existingProfile } };
}

export default withZkLoginSessionRequired( ({session, myAddress, nostr, existingProfile} 
    : {session: any, myAddress: string, nostr: any, existingProfile: any}) => {

    const [avatar, setAvatar] = useState('')
    const [loading, setLoading] = useState(true)
    const [shareOpen, setShareOpen] = useState(false)
    const [link, setLink] = useState('')
        
    // const handleProfileUpdate = (data: Profile[]) => {
    //     console.log('in profile handleProfileUpdate', data);
        
    //     const profile = data.find(x => x.creator === nostr.pub);
    //     if (profile) {
    //          setProfile(profile);
    //          setAvatar(profile.avatar)
    //     }
    //      setLoading(false)
    //  }
 
    //  useEffect(() => {
    //      raven?.removeListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
    //      raven?.addListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
    //     //  if (!profile) {
    //     //      setTimeout(() => setLoading(false), 2000)
    //     //  }
    //      return () => {
    //          raven?.removeListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
    //          //setLoading(false)
    //      }
    //  }, [raven, profile]);

    useEffect(() => {
        if (existingProfile) {
            console.log(existingProfile)
            //setProfile(existingProfile)
            setAvatar(existingProfile.avatar)
        }
        setLoading(false)
    }, [])

    const handleShareClick = async () => {
        // console.log('in handle share click')
         let keyExists = await checkShareKeyExistsKV(myAddress, existingProfile.pubkey)
         let originalLink = `${API_HOST}${CONTACT_SWALL_DETAILS_ROUTE}/${myAddress}`
         if (keyExists && keyExists.length > 0) {
             let key = keyExists[0]
             console.log('key', key)
             if (key) {
                 let shareID = key.split(':')[2]
                 let sharedLink = `${SHARE_HOST}/${shareID}`
                 let result = await createShareKV(myAddress, existingProfile.pubkey, shareID, originalLink)
                 console.log('result', result)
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
             let result = await createShareKV(myAddress, existingProfile.pubkey, shareID, originalLink)
             console.log('result', result)
             setLink(sharedLink)
             setShareOpen(true)
         }
     }

    if (loading) {
        return <Loading text="Loading qr code..."/>
    }

    return (
            <div className="w-screen h-screen bg-purpple overflow-auto">
                <div className="text-center text-white text-lg font-bold font-default leading-snug pt-2 w-full relative">
                    QR Code
                    <div onClick={() => window.location.href=`${PROFILE_DETAILS_ROUTE}/${myAddress}`} className="text-white absolute bottom-0 left-2">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                </div>
                <div className="flex flex-col items-center mt-5 gap-y-2">
                    {avatar && <img src={avatar} alt="avatar" className="w-16 h-16 bg-yellow rounded-full"/>}
                    {!avatar && <img src={DEFAULT_AVATAR} className="w-16 h-16 bg-yellow rounded-full"/>}
                    <div className="text-center text-white text-xs font-normal font-default">
                        Share this QR code with your friends and family to unlock more rewards.
                    </div>
                    <div className="w-80 h-80 rounded-2xl bg-white flex items-center justify-center">
                        <QRCode value={`${API_HOST}${CONTACT_SWALL_DETAILS_ROUTE}/${myAddress}`} className="p-6 w-72 h-72" />
                    </div>
                </div>
                <div className="flex flex-col items-center justify-center">
                    <button className="bg-sky px-32 py-2 rounded-lg mt-2" onClick={handleShareClick}>
                        <span className="text-center text-white text-base font-bold font-default">Share</span>
                    </button>
                    <ShareDrawer shareOpen={shareOpen} onShareOpenChange={setShareOpen} link={link}/>
                </div>
                <div className="flex flex-col items-center justify-center">
                    <FollowContacts/>
                </div>
            </div>
    )
})