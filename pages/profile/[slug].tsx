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


export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [profile, setProfile] = useAtom(profileAtom);
    const [keys] = useAtom(keysAtom);
    const [raven] = useAtom(ravenAtom);
    const [loading, setLoading] = useState(true)
    const [eyeOpen, setEyeOpen] = useState(false)
    const [pubCopy, setPubCopy] = useState(false)
    const [privCopy, setPrivCopy] = useState(false)
    const router = useRouter()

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
        axios
            .post('/api/profile/get', { pubkey: keys!.pub })
            .then((res: any) => {
                if (res.data && res.data.length > 0) {
                    setProfile(res.data[0])
                }
            })
            setTimeout(() => {
                setLoading(false)
            }, 2000)
       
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
                    <img src={profile.avatar} className="w-20 h-20 rounded-full"/>
                </div>
                <div onClick={() => window.location.href='/profile/qr'} className="flex items-center">
                    <span className="w-16 h-16 text-yellow"><QrCodeIcon/></span>
                </div>
            </div>
            <div className="flex flex-col justify-center items-center">
                <div className="text-center text-white text-xl font-bold font-default">{profile.userName}</div>
                <div className="text-white text-xs font-normal font-default">{profile.status}</div>
                <div className="text-white text-xs font-normal font-default">{profile.website}</div>
                <div className="flex justify-between items-center w-screen px-4">
                    <div className="flex items-center">
                        <div className="w-4 h-4 text-white"><KeyIcon/></div>
                        <div className="text-white text-xs font-bold font-default">
                        Private key
                        </div>
                    </div>
                    <div className="flex items-center gap-x-2 relative">
                        {eyeOpen ? <div onClick={() => setEyeOpen(!eyeOpen)}  className="text-yellow w-5 h-5 flex items-center">
                            <EyeIcon/>
                        </div>
                        : 
                        <div onClick={() => setEyeOpen(!eyeOpen)}  className="text-yellow w-5 h-5 flex items-center">
                            <EyeSlashIcon/>
                        </div>
                        }

                        <Toast.Provider swipeDirection="up">
                            <div onClick={handlePrivCopyClick} className="text-yellow w-5 h-5 flex items-center ">
                                <ClipboardDocumentIcon/>
                            </div>
                            <Toast.Root         
                                open={privCopy}
                                onOpenChange={setPrivCopy} duration={3000} className='absolute bottom-10 right-10 flex gap-x-2 items-center shadow-lg bg-sky text-white rounded-xl'>
                                <Toast.Description className='font-bold px-2 py-1 text-center w-32'>
                                    <div>Private key</div>
                                    <div>Copied!</div>
                                </Toast.Description>
                            </Toast.Root>
                            <Toast.Viewport />
                        </Toast.Provider>
                    </div>
                </div>
                <div className="w-screen px-3">
                    {eyeOpen?
                        <input type='text' value={keys?.priv + ' (managed by device)'} disabled className="bg-sky text-white text-sm h-6 rounded-2xl w-full px-2 text-center">
                        </input>
                        :
                        <input type='password' value={keys?.priv + ' (managed by device)'} disabled className="bg-sky text-white h-6 rounded-2xl w-full px-2 text-center">
                        </input>
                    }
                </div>
                <div className="w-screen px-4">
                    <div className="text-white text-xs font-normal font-default">
                    Your private key is crucial for controlling your Nostr account. Keep it secure and never share it with anyone. Use it only for secure storage or logging into another Nostr app. If you used a passkey to create your account, the private key will not be shown.
                    </div>
                </div>
                <div className="flex justify-between items-center w-screen px-4 mt-2">
                    <div className="flex items-center">
                        <div className="w-4 h-4 text-white"><KeyIcon/></div>
                        <div className="text-white text-xs font-bold font-default">
                            Public key
                        </div>
                    </div>
                    <div className="flex justify-end items-center relative">
                        {/* <div className="text-yellow w-5 h-5">
                            <CopyIcon/>
                        </div> */}
                        <Toast.Provider swipeDirection="up">
                            <div onClick={handlePubCopyClick} className="text-yellow w-5 h-5 flex items-center ">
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
                <div className="w-screen px-3">
                    <div className="bg-sky h-5 rounded-2xl flex items-center justify-center">
                        <span className="text-center text-white text-xs font-normal font-default leading-3 px-2">{truncateMiddle(pub, 20, '....')}</span>
                    </div>
                </div>
                <div className="w-screen px-4">
                    <div className="text-white text-xs font-normal font-default">
                    Your public key allows others on Nostr to find and connect with you. Share it freely wherever you like.
                    </div>
                </div>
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
                {profile.bio}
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
        <BottomNav index={3} user={null}/>
    </div>
    )
})