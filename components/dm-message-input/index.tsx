import { useState } from "react";
import * as Dialog from '@radix-ui/react-dialog';
import ImageUploading from 'react-images-uploading'
import { FaArrowUp, FaCamera, FaImage } from "react-icons/fa6";
import { IoIosCloseCircle } from "react-icons/io";
import { IoMdSend } from "react-icons/io";
import { ravenAtom } from "atoms";
import { useAtom } from "jotai";
import { fetchPost } from "client";
import { DM_MUTATE_API_ROUTE } from "const";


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

export default function DMMessageInput ({toAddress, fromAddress, toProfile, nostr, fromProfile, currentAddress}
    : {toAddress: string, fromAddress: string, toProfile: any, nostr: any, fromProfile: any, currentAddress: string}) {
    const [message, setMessage] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [image, setImage] = useState<any>([]);
    const [caption, setCaption] = useState('')
    const [raven] = useAtom(ravenAtom)


    const handleMessageChange = (e: any) => {
        //console.log('message change ' + e.target.value)
        setMessage(e.target.value);
    }

    const sendMessage = async () => {
        setMessage('')
        console.log('message ' + toProfile.pubkey)
        //console.log('channel id ' + JSON.stringify(channel))
        // create event
        let event = await raven!.sendDirectMessage(toProfile.pubkey, JSON.stringify({message: message}))
        console.log('event id is ' + event.id)
        // let dm = {
        //     id: '',
        //     from_pubkey: fromProfile.pubkey,
        //     to_pubkey     :    toProfile.pubkey,
        //     from_current_address: currentAddress,
        //     from_multisig_address: fromAddress,
        //     to_multisig_address: toAddress,
        //     content: message,
        //     event_id : event.id,
        //     created_at : new Date(),
        //     updated_at: new Date()
        // }
        // let dmRes = await fetchPost(`${DM_MUTATE_API_ROUTE}`, dm)
        // console.log('dm res ' + JSON.stringify(dmRes))
        //scrollToBottom()
        //console.log('post ' + JSON.stringify(postr))
    }

    const onSubmit = async () => {
        const file = image[0].file;
        try {
            let uploaded = await fetch('/api/upload', {
                method: 'POST',
                headers: { 'content-type': file?.type || 'application/octet-stream' },
                body: file,
            })
            let result = await uploaded.json()
            let attach = result.url
            let data = JSON.stringify({attach, caption})
            //console.log('channel id ' + JSON.stringify(channel))
            // create event
            let event = await raven!.sendDirectMessage(toProfile.pubkey, data)
            setDialogOpen(false)
           // console.log('event id is ' + event.id)
            // let posts = await fetch(POST_MUTATE_API_ROUTE, {
            //     method: 'POST',
            //     headers: {
            //         'Content-Type': 'application/json',
            //         },
            //     body: JSON.stringify({
            //         pubkey: nostr!.pub,
            //         current_address: user.wallet,
            //         multisig_address: multisigAddress,
            //         event_id: event.id,
            //         channel_event_id: channel.event_id,
            //         content: data,
            //         status: 'ACTIVE',
            //         created_at: new Date(),
            //         updated_at: new Date()
            //     }),
            // })
            // let post = await posts.json()
            //console.log('post ' + JSON.stringify(post))
            //window.location.href = `${POST_CHANNEL_ROUTE}/${channel.event_id}/${multisigAddress}`
        } catch (err) {
            console.error(err)
            //alert(err)
        }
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
            <Dialog.Root open={dialogOpen} onOpenChange={dialogOpen => setDialogOpen(!dialogOpen)}>
                <Dialog.Trigger className="w-10 h-10 flex justify-center items-center">
                    {!dialogOpen && <ImageUploadingButton
                        value={image}
                        onChange={(newImage: any) => {
                            console.log('upload on change')
                            setDialogOpen(true);
                            setImage(newImage);
                        }}
                    >
                    </ImageUploadingButton>}
                </Dialog.Trigger>
                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 bg-zinc-100 backdrop-blur"/>
                    <Dialog.Content className="fixed top-[20%] left-[5%] max-h-[85vh] w-[90vw] max-w-[450px]">
                        <Dialog.Title>
                        
                        </Dialog.Title>
                        <Dialog.Description>
                            {/* <div className="flex justify-end">
                                <button onClick={() => setDialogOpen(false)}>Close</button>
                            </div>
                            {image[0] && <img src={image[0].dataURL} alt="Preview" className="w-full h-60"/>}
                            <div className="flex w-auto justify-center items-center">
                                <input value={caption} onChange={(e) => setCaption(e.target.value)} className="rounded-3xl w-72 bg-gray-100 py-2 px-4" placeholder="Add a caption">
                                </input>
                                <div onClick={onSubmit} className="w-6 h-6 bg-purpple mx-2 rounded-full p-1 flex justify-center items-center">
                                    <ArrowUpIcon className="text-white"/>
                                </div>
                            </div> */}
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
                </Dialog.Portal>
            </Dialog.Root>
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