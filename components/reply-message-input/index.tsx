import { useRef, useState } from "react";
import * as Dialog from '@radix-ui/react-dialog';
import ImageUploading from 'react-images-uploading'
import { FaArrowUp, FaCamera, FaImage } from "react-icons/fa6";
import { IoIosCloseCircle } from "react-icons/io";
import { IoMdSend } from "react-icons/io";
import { ravenAtom } from "atoms";
import { useAtom } from "jotai";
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
import { fetchPost } from "client";
import { DM_MUTATE_API_ROUTE, REPLY_MUTATE_API_ROUTE, REPLY_MUTATE_KV_API_ROUTE, REPLY_STATUS } from "const";
import Loading from "../loading";


const ImageUploadingButton = ({ value, onChange, ...props }: {value: any, onChange: any}) => {
    return (
      <ImageUploading value={value} onChange={onChange}>
        {({ onImageUpload, onImageUpdate }) => (
            <div
            color="primary"
            onClick={value ? onImageUpload : () => onImageUpdate(0)}
            {...props}
            >
                {/* <div className="flex items-center gap-x-2">
                    <PlusIcon className="h-6 w-6 text-sky"/>
                    <div className="text-base font-normal font-default leading-none text-sky">Create Post</div>
                </div> */}
                <div>
                    <FaImage className="h-6 w-6 text-sky"/>
                </div>
            </div>
        )}
      </ImageUploading>
    );
};

export default function ReplyMessageInput ({post, channel, multisigAddress, owner, myProfile, user}
    : {post: any, channel: any, multisigAddress: any, owner: string, myProfile: any, user: any}) {
    const [message, setMessage] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [originalImage, setOriginalImage] = useState<any>(null)
    const [thumbnailImage, setThumbnailImage] = useState<any>(null)
    const [previewUrl, setPreviewUrl] = useState<string>('')
    const fileInputRef = useRef<HTMLInputElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const [caption, setCaption] = useState('')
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

    const sendReply = async () => {
        setSending(true)
        let content = JSON.stringify({message})
        //console.log('channel id ' + JSON.stringify(channel))
        // create event
        let channelTarget = {
            id: channel.event_id,
            creator: channel.owner,
            created: 0
        }
        let event = await raven!.sendReply(channelTarget, content, [], post!.event_id)
        //console.log('event id is ' + event.id)
        let replayBody = {
            pubkey: myProfile.pubkey,
            multisig_address: multisigAddress,
            current_address: user.wallet,
            event_id: event.id,
            channel_event_id: channel.event_id,
            post_event_id: post.event_id,
            last_content: content,
            status: REPLY_STATUS.ACTIVE,
            created_at: new Date(),
            updated_at: new Date()
        }
        //let replyRes = await fetchPost(REPLY_MUTATE_API_ROUTE, replayBody)
       // console.log('reply res ' + JSON.stringify(replyRes))
        let replyKVBody = {
            myAddress: multisigAddress,
            post_event_id: post.event_id,
            reply: JSON.stringify(replayBody)
        }
        
        let replyResKV = await fetchPost(REPLY_MUTATE_KV_API_ROUTE, replyKVBody)
        console.log('reply res kv ' + JSON.stringify(replyResKV))
        setMessage('')
        setCaption('')
        setPreviewUrl('')
        setThumbnailImage(null)
        setOriginalImage(null)
        setSending(false)
        //scrollToBottom()
    }


    const onSubmit = async () => {
        // setCaption('')
        // upload image
       // const file = image[0].file;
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
            let data = JSON.stringify({attach: thumbnailImageUploadedUrl, attach_original: originalImageUploadedUrl, message})
            let content = JSON.stringify({caption: caption, attach: thumbnailImageUploadedUrl, attach_original: originalImageUploadedUrl})
            // create event
            let event = await raven!.sendReply(channel, content, [], post!.event_id)
            console.log('event id is ' + event.id)
            let replayBody = {
                pubkey: myProfile.pubkey,
                multisig_address: multisigAddress,
                current_address: user.wallet,
                event_id: event.id,
                channel_event_id: channel.event_id,
                post_event_id: post.event_id,
                last_content: content,
                status: REPLY_STATUS.ACTIVE,
                created_at: new Date(),
                updated_at: new Date()
            }
           // let replyRes = await fetchPost(REPLY_MUTATE_API_ROUTE, replayBody)
           // console.log('reply res ' + JSON.stringify(replyRes))
            let replyKVBody = {
                myAddress: user.wallet,
                post_event_id: post.event_id,
                reply: JSON.stringify(replayBody)
            }
            let replyResKV = await fetchPost(REPLY_MUTATE_KV_API_ROUTE, replyKVBody)
            console.log('reply res kv ' + JSON.stringify(replyResKV))
        } catch (err) {
            console.error(err)
            //alert(err)
        } finally {
            onOpenChange(false)
            setMessage('')
            setCaption('')
            setPreviewUrl('')
            setThumbnailImage(null)
            setOriginalImage(null)
            setSending(false)
        }
       
        //setDialogOpen(false)
    }

    if (sending) {
        return (
            <Loading text="Sending..."/>
        )
    }

    return (
    <div className="flex justify-center items-center gap-x-2 w-full">
        <input onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    sendReply();
                }
            }} value={message} onChange={handleMessageChange} className="rounded-3xl bg-zinc-100 py-1.5 px-3 focus:outline-none w-full">
        </input>
        <div className="flex justify-center items-center">
        <Drawer open={isOpen} onOpenChange={onOpenChange}>
                <DrawerTrigger className="w-10 h-10 flex justify-center items-center">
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
                        className="hidden"/>
                        {/* <LongPrimaryButton onClick={() => fileInputRef.current?.click()}>
                            <div className="text-center text-white">Create</div>
                        </LongPrimaryButton> */}
                    <div onClick={() => fileInputRef.current?.click()}>
                        <FaImage className="h-6 w-6 text-sky"/>
                    </div>
                </DrawerTrigger>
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
                                    <input value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full px-4" placeholder="Add a caption">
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


            {/* <Dialog.Root open={dialogOpen} onOpenChange={dialogOpen => setDialogOpen(!dialogOpen)}> */}
                {/* <Dialog.Trigger className="w-10 h-10 flex justify-center items-center">
                    {!dialogOpen && <ImageUploadingButton
                        value={image}
                        onChange={(newImage: any) => {
                            console.log('upload on change')
                            setDialogOpen(true);
                            setImage(newImage);
                        }}
                    >
                    </ImageUploadingButton>}
                </Dialog.Trigger> */}
                {/* <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 bg-zinc-100 backdrop-blur"/>
                    <Dialog.Content className="fixed top-[20%] left-[5%] max-h-[85vh] w-[90vw] max-w-[450px]">
                        <Dialog.Title>
                        </Dialog.Title>
                        <Dialog.Description>

                            <div className="flex flex-col">
                                <div className="w-full">
                                    <div className="flex justify-end mt-2">
                                        <button onClick={() => setDialogOpen(false)}>
                                            <IoIosCloseCircle className="w-10 h-10 text-sky"/>
                                        </button>
                                    </div>
                                    {image[0] && <img src={image[0].dataURL} alt="Preview" className="w-full h-60"/>}
                                </div>
                                <div className="flex w-full items-center fixed bottom-3 left-8 px-2">
                                    <input value={caption} onChange={(e) => setCaption(e.target.value)} className="rounded-3xl w-72 bg-zinc-300 py-2 px-4 focus:outline-none" placeholder="Add a caption">
                                    </input>
                                    <div onClick={onSubmit} className="mx-2 rounded-full p-1 flex justify-center items-center">
                                        <IoMdSend className="text-sky w-8 h-8"/>
                                    </div>
                                </div>
                            </div>
                        </Dialog.Description>
                    </Dialog.Content>
                </Dialog.Portal> */}
            {/* </Dialog.Root> */}
        </div>

    </div>
    )
}