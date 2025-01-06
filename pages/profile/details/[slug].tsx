import { useAtom } from "jotai";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { keysAtom, profileAtom, ravenAtom } from "atoms";
import { ChatBubbleLeftEllipsisIcon, ChevronRightIcon, EyeIcon, 
    EyeSlashIcon, KeyIcon, PencilSquareIcon, PlusCircleIcon, 
    QrCodeIcon, ShareIcon, UsersIcon, ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import BottomNav from "components/nav/BottomNav";
import * as Toast from '@radix-ui/react-toast';
import { useEffect, useState, Fragment } from "react";
import { useRouter } from "next/router";
import { nip19 } from "nostr-tools";
import axios from "axios";
import { truncateMiddle } from "utils/truncate";
import { GetServerSideProps } from "next";
import { checkShareKeyExistsKV, createShareKV, getProfileKV } from "client";
import { getNostrKV } from "client/nostr";
import Image from 'next/image'
import MyPostsGallery from "components/posts-gallery";
import { LuTv } from "react-icons/lu";
import { CHANNEL_CREATE_ROUTE, CHANNEL_EXPLORE_ROUTE, CHANNEL_OVERVIEW_ROUTE, CONTACT_MY_ROUTE, CONTACT_SWALL_DETAILS_ROUTE, POST_CHANNEL_ROUTE, PROFILE_EDIT_ROUTE, PROFILE_INVITE_ROUTE } from "const";
import Loading from "components/loading";
import moment from "moment-timezone";
import IconButton from "~/components/ui/icon-button";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import ContactPostsList from "~/components/contact-posts-list";
import ContactChannelsList from "~/components/contact-channels-list";
import QRShareDrawer from "~/components/qr-share-drawer";
import { API_HOST, SHARE_HOST } from "~/lib/api/move";
import { customAlphabet } from 'nanoid'
import InviteContactDrawer from "~/components/invite-contact-drawer";
import ContactShareDrawer from "~/components/contact-share-drawer";

const tabs = [
    {id: 0, name: 'Posts'},
    {id: 1, name: 'Channels'},
]

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    let myAddress = slug
    let existingProfile = await getProfileKV(myAddress)

    return { props: { myAddress, existingProfile: existingProfile } };
}

export default withZkLoginSessionRequired( ({session, myAddress, existingProfile} 
    : {session: any, myAddress: string, existingProfile: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [profile, setProfile] = useAtom(profileAtom);
    const [loading, setLoading] = useState(true)
    const [activeIndex, setActiveIndex] = useState(0)
    const [qrShareOpen, setQrShareOpen] = useState(false)
    const [inviteOpen , setInviteOpen] = useState(false)
    const [link, setLink] = useState('')
    const router = useRouter()

    useEffect(() => {
        if (existingProfile) {
            //console.log(existingProfile)
            setProfile(existingProfile)
            //setPub(nip19.npubEncode(existingProfile.pubkey))
        }
        setLoading(false)
    }, [])

    const handleShareClick = async () => {
        // console.log('in handle share click')
         let keyExists = await checkShareKeyExistsKV(myAddress, existingProfile.event_id)
         if (keyExists && keyExists.length > 0) {
             let key = keyExists[0]
            // console.log('key', key)
             if (key) {
                 let code = key.split(':')[2]
                 let sharedLink = `${SHARE_HOST}/${code}`
                 setLink(sharedLink)
                 //setShareOpen(true)
             }
         } else {
            const nanoid = customAlphabet(
                 '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
                 6
            )
            let shareID = nanoid()
            let sharedLink = `${SHARE_HOST}/${shareID}`
            let originalLink = `${API_HOST}${CONTACT_SWALL_DETAILS_ROUTE}/${myAddress}`
            let result = await createShareKV(myAddress, existingProfile.event_id, shareID, originalLink)
            console.log('result', result)
            setLink(sharedLink)
            // setShareOpen(true)
        }
    }

    const handleQRShare = async () => {
        await handleShareClick()
        setQrShareOpen(true)
    }

    const handleInvite = async () => {
        await handleShareClick()
        setInviteOpen(true)
    }

    if (loading) {
        return <Loading text="Loading profile..."/>
    }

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
                    <div onClick={handleQRShare} className="flex items-center">
                        <span className="w-7 h-7 text-yellow"><QrCodeIcon/></span>
                    </div>
                    <QRShareDrawer QRshareOpen={qrShareOpen} onQRshareOpenChange={setQrShareOpen} link={link}/>
                    <div className="text-center text-yellow text-xl font-bold font-default">{existingProfile?.full_name}</div>
                    <div className="text-center text-yellow text-xs font-normal font-default">{existingProfile?.status}</div>
                    {/* <div className="text-center text-yellow text-xs font-normal font-default">{existingProfile?.website}</div> */}
                    <div className="text-center text-yellow text-xs font-normal font-default">Joined Nostr {existingProfile && existingProfile.created_at && moment(existingProfile.created_at).format('YYYY-MM-DD')}</div>
                    <div className="w-screen px-4 flex justify-evenly items-center my-5">
                        <div onClick={() => window.location.replace(`${CONTACT_MY_ROUTE}/${myAddress}`)} className="flex flex-col items-center hover:cursor-pointer">
                            <IconButton onClick={() => window.location.replace(`${CONTACT_MY_ROUTE}/${myAddress}`)}>
                                <ChatBubbleLeftEllipsisIcon className="h-6 w-6 text-white"/>
                            </IconButton>
                            <div className="text-white text-xs font-normal font-default">Lest's chat</div>
                        </div>
                        
                        <div onClick={() => window.location.replace(`${CHANNEL_EXPLORE_ROUTE}/${myAddress}`)} className="group flex flex-col items-center hover:cursor-pointer">
                            <IconButton onClick={() => window.location.replace(`${CHANNEL_EXPLORE_ROUTE}/${myAddress}`)}>
                                <UsersIcon className="h-6 w-6 text-white"/>
                            </IconButton>
                            <div className="text-white text-xs font-normal font-default">Explore Channels</div>
                        </div>
                        <div onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}/${myAddress}`)} className="flex flex-col items-center hover:cursor-pointer">
                            <IconButton onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}/${myAddress}`)}>
                                <LuTv className="w-6 h-6 text-white"/>
                            </IconButton>
                            <div className="text-white text-xs font-normal font-default">Add Channel</div>
                        </div>
                        <div onClick={handleInvite} className="flex flex-col items-center hover:cursor-pointer">
                            <IconButton onClick={handleInvite}>
                                <ShareIcon className="h-6 w-6 text-white"/>
                            </IconButton>
                            <div className="text-white text-xs font-normal font-default">Invite Friends</div>
                        </div>
                        <ContactShareDrawer shareOpen={inviteOpen} onShareOpenChange={setInviteOpen} link={link}/>
                    </div>
                </div>
            </div>
            <div className="h-auto bg-white w-screen px-4 pb-20">
                <div className="text-purpple text-base font-bold font-default">About Me</div>
                <div className="text-sky text-sm font-normal font-default py-4 break-words">
                    {profile?.bio}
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
                                            <ContactPostsList multisigAddress={myAddress} />
                                        </div>
                                    }
                                    {tab.id == 1 && (
                                        <div>
                                            <ContactChannelsList multisigAddress={myAddress} />
                                        </div>
                                    )}
                                </TabPanel>
                            ))}
                        </TabPanels>
                    </TabGroup>
                {/* <div className="flex justify-between">
                    <div className="text-purpple text-base font-bold font-default">My Posts</div>
                    <div onClick={() => window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}`)} className="flex group items-center">
                        <div className="text-sky text-sm font-default group-hover:text-blue-500">View All</div>
                        <div className="text-sky text-sm font-default flex items-center  group-hover:text-blue-500">
                            <ChevronRightIcon className='w-4 h-4 text-sky'/>
                        </div>
                    </div>
                </div>
                <MyPostsGallery myAddress={myAddress}/> */}
            </div>
            <BottomNav index={4} user={user}/>
        </div>
    )
})