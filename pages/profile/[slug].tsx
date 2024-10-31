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

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    // let redirectTo = ''
    // if ( context.query.redirectTo ) {
    //   redirectTo = context.query.redirectTo as string
    //   console.log('in redirect redirectTo ' + redirectTo)
    // }
    
    let multisigAddress = slug
    let existingProfile = await getProfileKV(multisigAddress)
    let nostr = await getNostrKV(slug)
    return { props: { multisigAddress, nostr: nostr, existingProfile: existingProfile } };
}

export default withZkLoginSessionRequired( ({session, multisigAddress, nostr, existingProfile} 
    : {session: any, multisigAddress: string, nostr: any, existingProfile: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [profile, setProfile] = useAtom(profileAtom);
    const [keys] = useAtom(keysAtom);
    const [raven] = useAtom(ravenAtom);
    const [loading, setLoading] = useState(true)
    const [eyeOpen, setEyeOpen] = useState(false)
    const [pubCopy, setPubCopy] = useState(false)
    const [privCopy, setPrivCopy] = useState(false)
    const router = useRouter()
    //console.log('profile', JSON.stringify(profile))
    let pub = ''
    if (keys && keys.pub) {
        pub = nip19.npubEncode(keys!.pub)
    }

   
    const handlePrivCopyClick = () => {
        navigator.clipboard.writeText(keys!.priv) // Write text to clipboard
          .then(() => {
            //console.log("Text copied to clipboard:", address);
            setPrivCopy(true);
          })
          .catch(err => {
            console.error("Failed to copy text: ", err);
            setPrivCopy(false)
            // alert("Failed to copy text. Please try again.");
          });
    };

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

    useEffect(() => {
        // axios
        //     .post('/api/profile/get', { pubkey: keys!.pub })
        //     .then((res: any) => {
        //         if (res.data && res.data.length > 0) {
        //             setProfile(res.data[0])
        //         }
        //     })
        //     setTimeout(() => {
        //         setLoading(false)
        //     }, 2000)
        if (existingProfile) {
            setProfile(existingProfile)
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
                    <div onClick={() => window.location.href='/profile/edit'} className="text-white absolute top-2 right-3">
                        <PencilSquareIcon className="w-6 h-6"></PencilSquareIcon>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-3 mt-4">
                <div className="flex items-center justify-end gap-x-2">
                    {/* <div className="w-11 h-11 rounded-full bg-yellow"></div>
                    <div className="w-11 h-11 rounded-full bg-yellow"></div> */}
                </div>
                <div className="flex justify-center">
                    {/* <div className="w-20 h-20 rounded-full bg-yellow"></div> */}
                    <img src="https://lh3.googleusercontent.com/a/ACg8ocIv5Hkus7DuuncBhNULGJcbLuKGP82RYyH4FrHyjqq0NO6TmXs_=s96-c" className="w-20 h-20 rounded-full"/>
                    
                </div>
                <div onClick={() => window.location.href='/profile/qr'} className="flex items-center">
                    <span className="w-16 h-16 text-yellow"><QrCodeIcon/></span>
                </div>
            </div>
            <div className="flex flex-col justify-center items-center">
                <div className="text-center text-white text-xl font-bold font-default">{profile?.full_name}</div>
                <div className="text-white text-xs font-normal font-default">{profile?.email}</div>
                <div className="text-white text-xs font-normal font-default">{profile?.joined}</div>
                <div className="w-screen px-4 flex justify-evenly items-center my-3">
                    <div className="flex flex-col items-center">
                        <div className="bg-yellow rounded-full h-10 w-10 flex justify-center items-center">
                            <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-purpple"/>
                        </div>
                        <div className="text-yellow text-xs font-normal font-default">Lest's chat</div>
                    </div>
                    <div onClick={() => router.push('/channel/explore')} className="group flex flex-col items-center">
                        <div className="bg-yellow group-hover:bg-amber-400 rounded-full h-10 w-10 flex justify-center items-center">
                            <UsersIcon className="h-6 w-6 text-purpple"/>
                        </div>
                        <div className="text-yellow group-hover:text-amber-400 text-xs font-normal font-default">Explore Channels</div>
                    </div>
                    <div onClick={() => router.push('/channel/create')} className="flex flex-col items-center">
                        <div className="bg-yellow rounded-full h-10 w-10 flex items-center justify-center">
                            <PlusCircleIcon className="h-6 w-6 text-purpple"/>
                        </div>
                        <div className="text-yellow text-xs font-normal font-default">Add Channel</div>
                    </div>
                    <div onClick={() => window.location.href='/profile/invite'} className="flex flex-col items-center">
                        <div className="bg-yellow rounded-full h-10 w-10 flex justify-center items-center">
                            <ShareIcon className="h-6 w-6 text-purpple"/>
                        </div>
                        <div className="text-yellow text-xs font-normal font-default">Invite Friends</div>
                    </div>
                </div>
            </div>
        </div>
        {/* <div className="text-white fixed top-0 right-0">Edit</div> */}
        <div className="h-auto bg-white w-screen px-4">
            <div className="text-purpple text-base font-bold font-default">Bio</div>
            <div className="text-sky text-sm font-normal font-default h-24">
                {/* {profile.bio} */}
            </div>
            <div className="flex justify-between">
                <div className="text-purpple text-base font-bold font-default">Channels</div>
                
                <div onClick={() => router.push('/channel/mychannels')} className="flex group">
                    <div className="text-sky text-base font-default group-hover:text-blue-500">View All</div>
                    <div className="text-sky text-base font-default flex items-center  group-hover:text-blue-500">
                        <ChevronRightIcon className='w-6 h-6 text-sky'/>
                    </div>
                </div>
            </div>
            {/* <MyChannels/> */}
        </div>
    </div>
    )
})