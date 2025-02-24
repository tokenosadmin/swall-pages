import { CircularProgress } from "@mui/material";
import { ArrowLeftIcon, DocumentDuplicateIcon } from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { checkShareKeyExistsKV, createShareKV, getProfileKV } from "client";
import { CONTACT_SWALL_DETAILS_ROUTE, PROFILE_DETAILS_ROUTE } from "const";
import ShareDrawer from "components/share-drawer";
import { API_HOST } from "lib/api/move";
import { customAlphabet } from 'nanoid'
import { SHARE_HOST } from "lib/api/move";
import FollowContacts from "components/follow-contacts";
import Loading from "components/loading";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };

    let myAddress = slug
    let existingProfile = await getProfileKV(myAddress)

    return { props: { myAddress, existingProfile: existingProfile } };
}

export default withZkLoginSessionRequired( ({session, myAddress, existingProfile} 
    : {session: any, myAddress: string, existingProfile: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    //const [profile, setProfile] = useAtom(profileAtom);
    const [loading, setLoading] = useState(true)
    const [avatar, setAvatar] = useState('')
    const [shareOpen, setShareOpen] = useState(false)
    const [link, setLink] = useState('')

    // const handleLinkCopyClick = () => {
    //     navigator.clipboard.writeText('') // Write text to clipboard
    //       .then(() => {
    //         //console.log("Text copied to clipboard:", address);
    //         setLinkCopy(true);
    //       })
    //       .catch(err => {
    //         console.error("Failed to copy text: ", err);
    //         setLinkCopy(false)
    //         // alert("Failed to copy text. Please try again.");
    //       });
    // };

    useEffect(() => {
        if (existingProfile) {
            console.log(existingProfile)
            //setProfile(existingProfile)
            setAvatar(existingProfile.avatar)
        }
        setLoading(false)
    }, [])

    // const handleProfileUpdate = (data: Profile[]) => {
    //     console.log('in profile handleProfileUpdate', data);

    //      const profile = data.find(x => x.creator === nostr.pub);
    //      if (profile) {
    //         setProfile(profile);
    //         setAvatar(profile.avatar)
    //      }
    //      setLoading(false)
    //  }
 
    //  useEffect(() => {
    //      raven?.removeListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
    //      raven?.addListener(RavenEvents.ProfileUpdate, handleProfileUpdate);

    //      return () => {
    //          raven?.removeListener(RavenEvents.ProfileUpdate, handleProfileUpdate);
    //      }
    //  }, [raven, profile]);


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
        return <Loading text="Loading profile..."/>
    }
    return (
        <div className="w-screen h-screen bg-purpple overflow-auto">
            <div className="text-center text-white text-lg font-bold font-default leading-snug pt-2 w-full relative">
                    Invite Friends
                <div onClick={() => window.location.href = `${PROFILE_DETAILS_ROUTE}/${myAddress}`} className="text-white absolute bottom-0 left-2">
                    <ArrowLeftIcon className="w-6 h-6"/>
                </div>
            </div>
            <div className="flex flex-col items-center justify-center">
                <img src={avatar} className="w-16 h-16 rounded-full mt-5"></img>
                <div className="text-center text-white text-xs font-normal font-default">
                    Share this invite link with your friends and family to <br/> unlock more rewards.
                </div>
                <div className="bg-yellow rounded-3xl w-80 h-44 mt-2">
                    <div className="flex items-center justify-center border-b border-violet-950">
                        <img src='/images/swall.png' className="w-1/3 px-2 py-4"/>
                        <div className="text-purpple text-base font-semibold font-default py-3 border-l border-violet-950 px-2">
                            Unleash your creativity, earn $$$+++, and watch the funniest meme channels with SWALL!
                        </div>
                    </div>
                    <div className="flex gap-x-2 items-center justify-center">
                        <img src={avatar} className="w-9 h-9 rounded-full my-2"/>
                        <div className="text-purpple text-xs font-normal font-default">Join my channel for exclusive content and <br/>a fun, engaging community!</div>
                    </div>
                </div>
                {/* <div className="flex justify-between items-center w-screen px-10 mt-2 relative">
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
                    {/* <Toast.Provider swipeDirection="up">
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
                    </Toast.Provider> */}
                {/* </div>  */}
                {/* <div className="w-screen px-10">
                    <div className="bg-yellow h-auto rounded-2xl flex items-center justify-center">
                        <span className="text-purpple text-xs font-normal font-default leading-3 px-2 py-2">https://s.swall.xyz/rwswallet88</span>
                    </div>
                </div> */}
                <div className="flex flex-col items-center justify-center mt-10">
                    <button onClick={handleShareClick} className="bg-sky px-32 py-2 rounded-lg mt-2">
                        <span className="text-center text-white text-base font-bold font-default">Share</span>
                    </button>
                    <ShareDrawer shareOpen={shareOpen} onShareOpenChange={setShareOpen} link={link}/>
                </div>
                <FollowContacts/>
            </div>
        </div>
    )
})