import { ArrowLeftIcon, EllipsisVerticalIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import * as Popover from '@radix-ui/react-popover';
import { IoChatboxEllipsesOutline } from "react-icons/io5";
import ImageUploading from 'react-images-uploading'
import { LuPlus } from "react-icons/lu"
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import { CHANNEL_CREATOR_BIO_ROUTE, CHANNEL_DETAILS_ROUTE, CHANNEL_OVERVIEW_ROUTE, POST_MUTATE_API_ROUTE } from "const";
import { Fragment, useEffect, useRef, useState } from "react";
import { CHANNEL_CREATE_ROUTE } from "const";
import { GetServerSideProps } from "next";
import { getProfileKV, getLicenseTotalKV, getMemberTotalKV, checkLicenseHolderRole, checkCreatorRole, checkMemberRole } from "client";
import { getChannelKV } from "client";
import { useAtom } from "jotai";
import { ravenAtom } from "atoms";
import ChannelPostsList from "components/channel-posts-list";
import { HiMiniUserGroup } from "react-icons/hi2";
import { TbLicense } from "react-icons/tb";
import { truncate } from "utils/truncate";
import Loading from "components/loading";
import imageCompression from 'browser-image-compression'
import PostThumbnail from "~/components/post-thumbnail";
import LongPrimaryButton from "~/components/ui/long-primary-button";
import ChannelChatMessageInput from "~/components/channel-chat-message-input";
import ChannelChatMessagesList from "~/components/channel-chat-message-list";

// const ImageUploadingButton = ({ value, onChange, ...props }: {value: any, onChange: any}) => {
//     return (
//       <ImageUploading value={value} onChange={onChange}>
//         {({ onImageUpload, onImageUpdate }) => (
//             <div className="w-screen px-6 bg-white py-4"
//             onClick={value ? onImageUpload : () => onImageUpdate(0)}
//             {...props}
//             >
//                 <div className=" bg-sky w-full px-5 flex justify-center items-center gap-x-2 py-4 rounded-xl">
//                     {/* <PlusIcon className="h-6 w-6 text-xl font-extrabold text-white"/> */}
//                     <div className="text-xl font-extrabold font-default leading-none text-white">Create Post</div>
//                 </div>
//             </div>
//         )}
//       </ImageUploading>
//     );
// };

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let defaultIndex = 0
    if (context.query.activeIndex) {
        defaultIndex = parseInt(context.query.activeIndex as string)
    }
    let channel_id = slug[0]
    let owner = slug[1]
    let myAddress = slug[2]

    let license = null
    let channel = await getChannelKV(owner, channel_id)
    if (!channel) {
        return { 
            redirect: {
                destination: '/channelNotFound',
                permanent: false,
            },
        }
    }
    let profile = await getProfileKV(owner)

    let myProfile = await getProfileKV(myAddress)
    // if (!profile) {
    //     return { 
    //         redirect: {
    //             destination: '/addressNotFound',
    //             permanent: false,
    //         },
    //     }
    // }
    let isCreator = false
    let isMember = false
    let isLicenseHolder = false
    if (myAddress) {
        let creatorExists = await checkCreatorRole(channel_id, myAddress)
        if (creatorExists) {
            isCreator = true
        }
        let memberExists = await checkMemberRole(channel_id, myAddress)
        if (memberExists) {
            isMember = true
        }
        let licenseHolderExists = await checkLicenseHolderRole(channel_id, myAddress)
        if (licenseHolderExists) {
            isLicenseHolder = true
        }
    }

    let memberTotal = await getMemberTotalKV(channel_id)
    let licenseTotal = await getLicenseTotalKV(channel_id)

    return { props: { channel: channel, defaultIndex: defaultIndex,
        profile: profile, license: license, memberTotal: memberTotal, licenseTotal: licenseTotal, 
        isCreator: isCreator, isMember: isMember, isLicenseHolder: isLicenseHolder, myProfile: myProfile } };
}

const tabs = [
    {id: 0, name: 'Channel Posts'},
    {id: 1, name: 'Channel Chats'},
]
    

export default withZkLoginSessionRequired(
    ({session, channel, defaultIndex, profile, memberTotal, licenseTotal, isCreator, isMember, isLicenseHolder, myProfile} 
    : {session: any, channel: any, defaultIndex: number, profile: any, memberTotal: number, licenseTotal: number, 
        isCreator: boolean, isMember: boolean, isLicenseHolder: boolean, myProfile: any}) => {
        const { user } = session      
        const [dialogOpen, setDialogOpen] = useState<boolean>(false);
        //const [image, setImage] = useState<any>([]);
        const [message, setMessage] = useState<string>('');
        const [loading, setLoading] = useState(true)
        const [creatingPost, setCreatingPost] = useState(false)
        const [originalImage, setOriginalImage] = useState<any>(null)
        const [thumbnailImage, setThumbnailImage] = useState<any>(null)
        const [previewUrl, setPreviewUrl] = useState<string>('')
        const fileInputRef = useRef<HTMLInputElement>(null);
        const [activeIndex, setActiveIndex] = useState(defaultIndex);
        const [raven] = useAtom(ravenAtom)

        const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0];
            if (!file) return;

            try {
                // Create thumbnail
                const options = {
                    maxSizeMB: 0.1,
                    maxWidthOrHeight: 270,
                    useWebWorker: true,
                };
                let thumbnail = await imageCompression(file, options)
                setThumbnailImage(thumbnail)
                setOriginalImage(file)
                const reader = new FileReader();
                reader.onload = (e) => {
                    const imageUrl = e.target?.result as string;
                    setPreviewUrl(imageUrl);
                    setDialogOpen(true)
                };
                reader.readAsDataURL(file);
            } catch (error) {
                console.error('Error uploading images:', error);
              }
    
        };

        const onSubmit = async () => {
            setCreatingPost(true)
            try {
                let originalImageUploaded = await fetch('/api/upload', {
                    method: 'POST',
                    headers: { 'content-type': originalImage?.type || 'application/octet-stream', path: 'post' },
                    body: originalImage,
                })
                let originalImageUploadedResult = await originalImageUploaded.json()
                let originalImageUploadedUrl = originalImageUploadedResult.url
                let thumbnailImageUploaded = await fetch('/api/upload', {
                    method: 'POST',
                    headers: { 'content-type': thumbnailImage?.type || 'application/octet-stream', path: 'post' },
                    body: thumbnailImage,
                })
                let thumbnailImageUploadedResult = await thumbnailImageUploaded.json()
                let thumbnailImageUploadedUrl = thumbnailImageUploadedResult.url
                let data = JSON.stringify({attach: thumbnailImageUploadedUrl, attach_original: originalImageUploadedUrl, message})
                //console.log('channel id ' + JSON.stringify(channel))
                // create event
                let event = await raven!.sendPublicMessage(channel, data, [], channel.event_id)
               // console.log('event id is ' + event.id)
                let posts = await fetch(POST_MUTATE_API_ROUTE, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        },
                    body: JSON.stringify({
                        pubkey: myProfile.pubkey,
                        current_address: user.wallet,
                        multisig_address: myProfile.multisig_address,
                        event_id: event.id,
                        channel_event_id: channel.event_id,
                        content: data,
                        status: 'ACTIVE',
                        created_at: new Date(),
                        updated_at: new Date()
                    }),
                })
                let post = await posts.json()
                //console.log('post ' + JSON.stringify(post))
                //window.location.href = `${POST_CHANNEL_ROUTE}/${channel.event_id}/${owner}`
                window.location.reload()
            } catch (err) {
                console.error(err)
                //setCreatingPost(false)
                alert(err)
            }
        }

        useEffect(() => {
            const getData = async () => {
                if (user.wallet) {

                }
            }
            getData()
            setLoading(false)
        }, [user.wallet])

        const onOpenChange = (open: boolean) => {
            setDialogOpen(open)
        }

        const onMessageChange = (message: string) => {
            setMessage(message)
        }

        if (loading) {
            return <Loading text="Loading..."/>
        }

        if (creatingPost) {
            return <Loading text="Creating post..."/>
        }
        
        return (
            <div className="w-screen h-auto relative">
                <div className="grid grid-cols-5 p-2">
                    <div onClick={() => {window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}`)}} className="text-sky text-sm font-bold font-default leading-snug col-span-1">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="col-span-3 flex justify-center gap-x-2 items-center">
                        <div className="text-sky text-lg font-bold font-default leading-snug">{channel?.channel_name && truncate(channel?.channel_name, 40)}</div>
                    </div>
                    <div className="flex justify-end gap-x-2 col-span-1">
                        {/* <IoChatboxEllipsesOutline onClick={() => window.location.replace(`${CHAT_CHANNEL_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)} className="w-6 h-6 text-sky hover:text-sky/80"/> */}
                        <LuPlus onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}`)} className="w-6 h-6 text-sky hover:text-sky/60"/>
                        <Popover.Root>
                            <Popover.Trigger asChild>
                                <EllipsisVerticalIcon className="w-6 h-6 text-sky hover:text-sky/60"/>
                            </Popover.Trigger>
                            <Popover.Portal>
                                <Popover.Content className="bg-sky rounded-md focus:outline-none" side='left' align='start' alignOffset={30}>
                                    {/* <div className="border-b border-white flex items-center px-2 py-1">
                                        <MagnifyingGlassIcon className="w-5 h-5 text-white"/>
                                        <div className="text-white font-default font-semibold text-base px-2 py-1">Search</div>
                                    </div> */}
                                    <div onClick={() => window.location.replace(`${CHANNEL_DETAILS_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)} className="border-b border-white">
                                        <div className="text-white font-default font-semibold text-base px-2 py-1">About Channel</div>
                                    </div>
                                    <div onClick={() => window.location.replace(`${CHANNEL_CREATOR_BIO_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)} className="text-white font-default font-semibold text-base px-2 py-1">Creator Bio</div>
                                </Popover.Content>
                            </Popover.Portal>
                        </Popover.Root>  
                    </div>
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
                                            // if (tab.id == 0) {  
                                            //     setMyChannel(false)
                                            // }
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
                                {tab.id == 0 && (
                                    <div className="flex flex-col h-auto px-2 overflow-auto">
                                        <div className="flex justify-between items-center mt-2 bg-yellow p-2">
                                            <div className="flex items-center gap-x-2">
                                                <div>
                                                    <HiMiniUserGroup className="w-4 h-4 text-violet-950"/>
                                                </div>
                                                <div className="text-violet-950 text-sm font-normal font-default leading-tight">{memberTotal} members</div>
                                            </div>
                                            <div className="flex items-center gap-x-2">
                                                <div>
                                                    <TbLicense className="w-5 h-5"/>
                                                </div>
                                                <div className="text-violet-950 text-sm font-normal font-default leading-tight">{licenseTotal} licenses</div>
                                            </div>
                                        </div>
                                        <ChannelPostsList owner={channel.owner} multisigAddress={myProfile.multisig_address} channel={channel} profile={profile}/>
                                        {isCreator  &&  
                                        <div className="w-full fixed bottom-0 px-2 py-4 bg-white flex justify-center">
                                                <input id="channel-banner"
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/png, image/svg+xml, image/jpeg, image/jpg"
                                                onChange={handleFileChange}
                                                className="hidden"/>
                                                <LongPrimaryButton onClick={() => fileInputRef.current?.click()}>
                                                    <div className="text-center text-white">Create</div>
                                                </LongPrimaryButton>
                                                <PostThumbnail isOpen={dialogOpen} 
                                                onOpenChange={onOpenChange} 
                                                imagePreviewUrl={previewUrl} 
                                                onSubmit={onSubmit}
                                                message={message}
                                                onMessageChange={onMessageChange}/>
                                        </div>}
                                    </div>)}
                                {tab.id == 1 && (
                                    <div className="flex flex-col h-auto px-2 overflow-auto">
                                        <div className="flex justify-between items-center mt-2 p-2 bg-yellow">
                                            <div className="flex items-center gap-x-2">
                                                <div>
                                                    <HiMiniUserGroup className="w-4 h-4 text-violet-950"/>
                                                </div>
                                                <div className="text-violet-950 text-sm font-normal font-default leading-tight">{memberTotal} members</div>
                                            </div>
                                            <div className="flex items-center gap-x-2">
                                                <div>
                                                    <TbLicense className="w-5 h-5"/>
                                                </div>
                                                <div className="text-violet-950 text-sm font-normal font-default leading-tight">{licenseTotal} licenses</div>
                                            </div>
                                        </div>
                                        <ChannelChatMessagesList myProfile={myProfile} channel={channel}/>
                                        {!isCreator && isMember && isLicenseHolder && 
                                            <div className="w-screen fixed bottom-0 p-2 bg-white">
                                                <ChannelChatMessageInput channel={channel} user={user} myProfile={myProfile}/>
                                            </div>}
                                        {isCreator && <div className="w-screen fixed bottom-0 p-2 bg-white">
                                            <ChannelChatMessageInput channel={channel} user={user} myProfile={myProfile}/>
                                        </div>}
                                    </div>)}
                            </TabPanel>
                        ))}
                    </TabPanels>
                </TabGroup>

                {/* {isCreator && <div className="w-full fixed bottom-0 px-2 bg-white flex justify-center">
                    <div className="flex w-full items-center justify-center">
                        <Dialog.Root open={dialogOpen} onOpenChange={dialogOpen => setDialogOpen(!dialogOpen)}> */}
                            {/* <Dialog.Trigger>
                                {!dialogOpen && <ImageUploadingButton
                                    value={image}
                                    onChange={(newImage: any) => {
                                        //console.log('upload on change')
                                        setDialogOpen(true);
                                        setImage(newImage);
                                    }}
                                >
                                </ImageUploadingButton>}
                            </Dialog.Trigger> */}
                            {/* <Dialog.Portal>
                                <Dialog.Overlay className="fixed inset-0 bg-white backdrop-blur"/>
                                <Dialog.Content className="fixed top-[20%] left-[5%] max-h-[85vh] w-[90vw] max-w-[450px]">
                                    <Dialog.Title>
                                    
                                    </Dialog.Title>
                                    <Dialog.Description>
                                        <div className="flex flex-col">
                                            <div>
                                                <div className="flex justify-end mt-2">
                                                    <button onClick={() => setDialogOpen(false)}>
                                                        <IoIosCloseCircle className="w-10 h-10 text-sky"/>
                                                    </button>
                                                </div>
                                                {image[0] && <img src={image[0].dataURL} alt="Preview" className="w-full h-60 mt-2"/>}
                                            </div>
                                            <div className="flex w-full items-center fixed bottom-5 left-0 px-2">
                                                <input value={message} onChange={(e) => setMessage(e.target.value)} className="rounded-3xl w-full bg-gray-100 py-2 px-4 focus:outline-none" placeholder="Add a caption">
                                                </input>
                                                <div onClick={onSubmit} className="mx-2 rounded-full p-1 flex justify-center items-center">
                                                    <IoMdSend className="text-sky w-8 h-8"/>
                                                </div>
                                            </div>
                                        </div>
                                    </Dialog.Description>
                                </Dialog.Content>
                            </Dialog.Portal>
                        </Dialog.Root>
                    </div>
                </div>} */}
            </div>
        )
    }
)