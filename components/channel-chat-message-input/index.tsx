import { useRef, useState } from "react";
import { FaImage } from "react-icons/fa6";
import { IoIosCloseCircle } from "react-icons/io";
import { IoMdSend } from "react-icons/io";
import { ravenAtom } from "atoms";
import { useAtom } from "jotai";
import { fetchPost } from "client";
import { CHAT_CHANNEL_KV_MUTATE_API_ROUTE, CHAT_CHANNEL_MUTATE_API_ROUTE } from "const";
import imageCompression from 'browser-image-compression'
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "~/components/ui/drawer"
import moment from "moment";

export default function ChannelChatMessageInput ({channel, user, myProfile}
    : {channel: any, user: any, myProfile: any }) {
    const [message, setMessage] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [caption, setCaption] = useState('')
    const [originalImage, setOriginalImage] = useState<any>(null)
    const [thumbnailImage, setThumbnailImage] = useState<any>(null)
    const [previewUrl, setPreviewUrl] = useState<string>('')
    const fileInputRef = useRef<HTMLInputElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const [sending, setSending] = useState(false)
    const [raven] = useAtom(ravenAtom)


    const handleMessageChange = (e: any) => {
        //console.log('message change ' + e.target.value)
        setMessage(e.target.value);
    }

    const onOpenChange = (open: boolean) => {
        setIsOpen(open)
    }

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
                setIsOpen(true)
            };
            reader.readAsDataURL(file);
        } catch (error) {
            console.error('Error uploading images:', error);
          }
    };

    const sendMessage = async () => {
        setSending(true)
        setMessage('')
        let targetChannel = {
            id: channel.event_id,
            creator: channel.owner,
            created: moment().valueOf()
        }
        let content = JSON.stringify({message: message})
        let event = await raven!.sendCommunityMessage(targetChannel, content)
        //console.log('event id is ' + event.id)
        let chatMessage = {
            pubkey: myProfile.pubkey,
            event_id : event.id,
            current_address: user.wallet,
            multisig_address: myProfile.multisig_address,
            channel_event_id: channel.event_id,
            last_content: content,
            created_at : new Date(),
            updated_at: new Date()
        }
       // let chatMessageRes = await fetchPost(`${CHAT_CHANNEL_MUTATE_API_ROUTE}`, chatMessage)
       // console.log('chatMessage res ' + JSON.stringify(chatMessageRes))
        let chatMessageKV = {
            myAddress: myProfile.multisig_address,
            channel_event_id: channel.event_id,
            chat: chatMessage
        }
        let chatMessageKVRes = await fetchPost(`${CHAT_CHANNEL_KV_MUTATE_API_ROUTE}`, chatMessageKV)
        console.log('chatMessageKV res ' + JSON.stringify(chatMessageKVRes))
        setSending(false)
        //scrollToBottom()
        //console.log('post ' + JSON.stringify(postr))
    }

    const onSubmit = async () => {
        setSending(true)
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
            let data = JSON.stringify({attach: thumbnailImageUploadedUrl, attach_original: originalImageUploadedUrl, caption: caption})
            let targetChannel = {
                id: channel.event_id,
                creator: channel.owner,
                created: moment().valueOf()
            }
            let content = JSON.stringify({caption: caption, attach: thumbnailImageUploadedUrl, attach_original: originalImageUploadedUrl})
            // create event
            let event = await raven!.sendCommunityMessage(targetChannel, content)
            console.log('event id is ' + event.id)
            let chatMessage = {
                pubkey: myProfile.pubkey,
                event_id : event.id,
                current_address: user.wallet,
                multisig_address: myProfile.multisig_address,
                channel_event_id: channel.event_id,
                last_content: content,
                created_at : new Date(),
                updated_at: new Date()
            }
            //let chatMessageRes = await fetchPost(`${CHAT_CHANNEL_MUTATE_API_ROUTE}`, chatMessage)
            let chatMessageKV = {
                myAddress: myProfile.multisig_address,
                channel_event_id: channel.event_id,
                chat: chatMessage
            }
            let chatMessageKVRes = await fetchPost(`${CHAT_CHANNEL_KV_MUTATE_API_ROUTE}`, chatMessageKV)
            console.log('chatMessageKV res ' + JSON.stringify(chatMessageKVRes))
            setCaption('')
            //console.log('chatMessage res ' + JSON.stringify(chatMessageRes))
            
        } catch (err) {
            console.error(err)
            //alert(err)
        } finally {
            setIsOpen(false)
            setSending(false)
        }
    }

    return (
    <div className="flex justify-center items-center gap-x-4 w-full">
        <input onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    sendMessage();
                }
            }} value={message} onChange={handleMessageChange} className="focus:outline-none w-full">
        </input>
        <div className="flex justify-center items-center">
            <Drawer open={isOpen} onOpenChange={onOpenChange}>
                {/* <DrawerTrigger className="w-10 h-10 flex justify-center items-center"> */}
                    {/* {!dialogOpen && <ImageUploadingButton
                        value={image}
                        onChange={(newImage: any) => {
                            console.log('upload on change')
                            setDialogOpen(true);
                            setImage(newImage);
                        }}
                    >
                    </ImageUploadingButton>} */}
                    <input id="chat-message-image"
                        ref={fileInputRef}
                        type="file"
                        accept="image/png, image/svg+xml, image/jpeg, image/jpg"
                        onChange={handleFileChange}
                        className="hidden"
                    />
                    <div onClick={() => fileInputRef.current?.click()}>
                        <FaImage className="h-8 w-8 text-sky"/>
                    </div>
                {/* </DrawerTrigger> */}
                <DrawerContent className="fixed inset-x-0 bottom-0 h-[100vh] bg-white">
                    <div className="flex flex-col h-full w-full">
                        {/* Fixed Header */}
                        <div className="flex-none bg-white z-10">
                            <DrawerHeader>
                                <DrawerTitle className="flex justify-between items-center">
                                    <div className="text-violet-950 font-default">Preview</div>
                                    <button onClick={() => onOpenChange(false)}>
                                        <IoIosCloseCircle className="w-8 h-8 text-sky"/>
                                    </button>
                                </DrawerTitle>
                                <DrawerDescription className="text-left text-violet-950 text-sm font-default">
                                This preview shows how your post image will appear on mobile devices.
                                </DrawerDescription>
                            </DrawerHeader>
                            {previewUrl && (
                                <div className="bg-white max-x-[270px] max-h-[270px]">
                                    <div className="flex justify-center items-center mb-4"> 
                                        <img 
                                            src={previewUrl} 
                                            ref={imageRef} 
                                            alt="post image preview" 
                                            className="max-x-[270px] max-h-[270px] object-cover"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Fixed Footer */}
                        <div className="flex-none bg-white">
                            <DrawerFooter>
                                <div className="flex w-full items-center fixed bottom-5 left-0 px-2">
                                    <input value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full" placeholder="Add a caption">
                                    </input>
                                    <div onClick={onSubmit} className="mx-2 rounded-full p-1 flex justify-center items-center">
                                        <IoMdSend className="text-sky w-8 h-8"/>
                                    </div>
                                </div>
                            </DrawerFooter>
                        </div>
                    </div>
                </DrawerContent>
            </Drawer>
        </div>
    </div>
    )
}