import { useRef, useState } from "react";
import * as Dialog from '@radix-ui/react-dialog';
import ImageUploading from 'react-images-uploading'
import { FaArrowUp, FaCamera, FaImage } from "react-icons/fa6";
import { IoIosCloseCircle } from "react-icons/io";
import { IoMdSend } from "react-icons/io";
import { ravenAtom } from "atoms";
import { useAtom } from "jotai";
import { fetchPost } from "client";
import imageCompression from 'browser-image-compression'
import { CHAT_STATUS, DM_KV_MUTATE_API_ROUTE, DM_MUTATE_API_ROUTE } from "const";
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
import Loading from "../loading";


export default function DMMessageInput ({toAddress, fromAddress, toProfile,  fromProfile, currentAddress}
    : {toAddress: string, fromAddress: string, toProfile: any, fromProfile: any, currentAddress: string}) {
    const [message, setMessage] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [image, setImage] = useState<any>([]);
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
        setSending(true)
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
        setSending(false)
    };

    const sendMessage = async () => {
        setSending(true)
        setMessage('')
       // console.log('message ' + toProfile.pubkey)
        //console.log('channel id ' + JSON.stringify(channel))
        // create event
        let content = JSON.stringify({message: message})
        let event = await raven!.sendDirectMessage(toProfile.pubkey, content)
        console.log('event id is ' + event.id)
        let dm = {
            id: '',
            from_pubkey: fromProfile.pubkey,
            to_pubkey: toProfile.pubkey,
            from_current_address: currentAddress,
            from_multisig_address: fromAddress,
            to_multisig_address: toAddress,
            last_content: content,
            event_id : event.id,
            created_at : new Date(),
            updated_at: new Date(),
            status: CHAT_STATUS.ACTIVE
        }
        let dmKV = {
            myAddress: fromAddress,
            toAddress: toAddress,
            dm: dm
        }
        let dmKVRes = await fetchPost(`${DM_KV_MUTATE_API_ROUTE}`, dmKV)
        console.log('dmKV res ' + JSON.stringify(dmKVRes))
        setSending(false)
       // console.log('post ' + JSON.stringify(postr))
    }

    // const onSubmit = async () => {
    //     setCaption('')
    //     const file = image[0].file;
    //     try {
    //         let uploaded = await fetch('/api/upload', {
    //             method: 'POST',
    //             headers: { 'content-type': file?.type || 'application/octet-stream' },
    //             body: file,
    //         })
    //         let result = await uploaded.json()
    //         let attach = result.url
    //         let content = JSON.stringify({attach, caption})
    //         //console.log('channel id ' + JSON.stringify(channel))
    //         // create event
    //         let event = await raven!.sendDirectMessage(toProfile.pubkey, content)
    //         let dm = {
    //             id: '',
    //             from_pubkey: fromProfile.pubkey,
    //             to_pubkey: toProfile.pubkey,
    //             from_current_address: currentAddress,
    //             from_multisig_address: fromAddress,
    //             to_multisig_address: toAddress,
    //             content: content,
    //             event_id : event.id,
    //             created_at : new Date(),
    //             updated_at: new Date()
    //         }
    //        // let dmRes = await fetchPost(`${DM_MUTATE_API_ROUTE}`, dm)
    //        // console.log('dm res ' + JSON.stringify(dmRes))
    //         let dmKV = {
    //             myAddress: fromAddress,
    //             toAddress: toAddress,
    //             dm: dm
    //         }
    //         let dmKVRes = await fetchPost(`${DM_KV_MUTATE_API_ROUTE}`, dmKV)
    //     console.log('dmKV res ' + JSON.stringify(dmKVRes))

           
    //     } catch (err) {
    //         console.error(err)
    //         //alert(err)
    //     } finally {
    //         setIsOpen(false)
    //         setCaption('')
    //     }
    // }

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

            
            //console.log('channel id ' + JSON.stringify(channel))
            // create event
            let event = await raven!.sendDirectMessage(toProfile.pubkey, data)
            console.log('event id is ' + event.id)
            let dm = {
                id: '',
                from_pubkey: fromProfile.pubkey,
                to_pubkey: toProfile.pubkey,
                from_current_address: currentAddress,
                from_multisig_address: fromAddress,
                to_multisig_address: toAddress,
                content: data,
                event_id : event.id,
                created_at : new Date(),
                updated_at: new Date()
            }
            let dmRes = await fetchPost(`${DM_MUTATE_API_ROUTE}`, dm)
            console.log('dm res ' + JSON.stringify(dmRes))
            let dmKV = {
                myAddress: fromAddress,
                toAddress: toAddress,
                dm: dm
            }
            let dmKVRes = await fetchPost(`${DM_KV_MUTATE_API_ROUTE}`, dmKV)
            console.log('dmKV res ' + JSON.stringify(dmKVRes))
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

    if (sending) {
        return <Loading text="Sending..."/>
    }

    return (
    <div className="flex justify-center items-center gap-x-2 w-full">
        <input onKeyDown={(e) => {
                if (e.key === 'Enter') {
                    sendMessage();
                }
            }} value={message} onChange={handleMessageChange} className="rounded-3xl bg-zinc-100 py-1.5 px-3 focus:outline-none w-full">
        </input>
        <div className="flex justify-center items-center">
            <Drawer open={isOpen} onOpenChange={onOpenChange}>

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
        {/* <div onClick={sendMessage} className="w-6 h-6 bg-purpple mx-2 rounded-full p-1 flex justify-center items-center">
            <FaArrowUp className="text-white"/>
        </div> */}
        {/* <div className="flex justify-center items-center">
            <FaCamera className="text-sky w-6 h-6"/>
        </div> */}
    </div>
    )
}