import { useState } from "react";
import * as Dialog from '@radix-ui/react-dialog';
import ImageUploading from 'react-images-uploading'
import { FaArrowUp, FaCamera, FaImage } from "react-icons/fa6";
import { IoIosCloseCircle } from "react-icons/io";
import { IoMdSend } from "react-icons/io";
import { ravenAtom } from "atoms";
import { useAtom } from "jotai";
import { fetchPost } from "client";
import { DM_MUTATE_API_ROUTE, REPLY_MUTATE_API_ROUTE, REPLY_STATUS } from "const";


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

export default function ReplyMessageInput ({post, channel, multisigAddress, owner, myProfile, user, nostr}
    : {post: any, channel: any, multisigAddress: any, owner: string, myProfile: any, user: any, nostr: any}) {
    const [message, setMessage] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [image, setImage] = useState<any>([]);
    const [caption, setCaption] = useState('')
    const [raven] = useAtom(ravenAtom)


    const handleMessageChange = (e: any) => {
        //console.log('message change ' + e.target.value)
        setMessage(e.target.value);
    }

    const sendReply = async () => {
        setMessage('')
        let content = JSON.stringify({message})
        //console.log('channel id ' + JSON.stringify(channel))
        // create event
        let channelTarget = {
            id: channel.event_id,
            creator: channel.owner,
            created: 0
        }
        let event = await raven!.sendReply(channelTarget, content, [], post!.event_id)
        console.log('event id is ' + event.id)
        // let replies = await fetch('/api/reply/upsert', {
        //     method: 'POST',
        //     headers: {
        //         'Content-Type': 'application/json',
        //         },
        //     body: JSON.stringify({
        //         pubkey: nostr!.pub,
        //         multisig_address: multisigAddress,
        //         current_address: user.wallet,
        //         event_id: event.id,
        //         channel_event_id: channel.event_id,
        //         post_event_id: post.event_id,
        //         content: content,
        //         status: 'ACTIVE',
        //         created_at: new Date(),
        //         updated_at: new Date()
        //     }),
        // })
        // let postr = await replies.json()
        let replayBody = {
            pubkey: nostr!.pub,
            multisig_address: multisigAddress,
            current_address: user.wallet,
            event_id: event.id,
            channel_event_id: channel.event_id,
            post_event_id: post.event_id,
            content: content,
            status: REPLY_STATUS.ACTIVE,
            created_at: new Date(),
            updated_at: new Date()
        }
        let replyRes = await fetchPost(REPLY_MUTATE_API_ROUTE, replayBody)
        console.log('reply res ' + JSON.stringify(replyRes))
        //scrollToBottom()
    }


    const onSubmit = async () => {
        setCaption('')
        // upload image
        const file = image[0].file;
        try {
            let uploaded = await fetch('/api/upload', {
                method: 'POST',
                headers: { 'content-type': file?.type || 'application/octet-stream' },
                body: file,
            })
            let result = await uploaded.json()
            let attach = result.url
            let content = JSON.stringify({attach, caption})
            //console.log('channel id ' + JSON.stringify(channel))
            // create event
            let event = await raven!.sendReply(channel, content, [], post!.event_id)
            console.log('event id is ' + event.id)
            let replayBody = {
                pubkey: nostr!.pub,
                multisig_address: multisigAddress,
                current_address: user.wallet,
                event_id: event.id,
                channel_event_id: channel.event_id,
                post_event_id: post.event_id,
                content: content,
                status: REPLY_STATUS.ACTIVE,
                created_at: new Date(),
                updated_at: new Date()
            }
            let replyRes = await fetchPost(REPLY_MUTATE_API_ROUTE, replayBody)
            console.log('reply res ' + JSON.stringify(replyRes))
        } catch (err) {
            console.error(err)
            //alert(err)
        } finally {
            setDialogOpen(false)
        }
        //setDialogOpen(false)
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
                        {/* <PostPreview image={image.length > 0 && image[0]} open={dialogOpen} onComplete={undefined} /> */}
                    </ImageUploadingButton>}
                    {/* <div onClick={() => setDialogOpen(true)}>Upload</div> */}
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