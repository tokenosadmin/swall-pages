import { ArrowLeftIcon, PlusCircleIcon, EllipsisVerticalIcon } from "@heroicons/react/24/outline";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import * as Popover from '@radix-ui/react-popover';
import { useRouter } from "next/router";
import Link from "next/link";
import MyPostsChannel from "components/my-posts-channel";
import * as Dialog from '@radix-ui/react-dialog';
import ImageUploading from 'react-images-uploading'
import { PlusIcon, XCircleIcon, ArrowUpIcon } from "@heroicons/react/24/outline";
import { useState } from "react";

const ImageUploadingButton = ({ value, onChange, ...props }: {value: any, onChange: any}) => {
    return (
      <ImageUploading value={value} onChange={onChange}>
        {({ onImageUpload, onImageUpdate }) => (
            <button className="w-screen px-6"
            onClick={value ? onImageUpload : () => onImageUpdate(0)}
            {...props}
            >
                <div className=" bg-sky w-full px-5 flex justify-center items-center gap-x-2 py-4 rounded-2xl">
                    <PlusIcon className="h-6 w-6 text-xl font-extrabold text-white"/>
                    <div className="text-xl font-extrabold font-default leading-none text-white">Create Post</div>
                </div>
            </button>
        )}
      </ImageUploading>
    );
};


export default withZkLoginSessionRequired(
    ({session, multisigAddress, nostr, channel, profile} 
    : {session: any, multisigAddress: string, nostr: any, channel: any, profile: any}) => {
        
        const router = useRouter();
        const [dialogOpen, setDialogOpen] = useState<boolean>(false);
        const [image, setImage] = useState<any>([]);
        const [message, setMessage] = useState<string>('');

        const onSubmit = async () => {
            console.log('submit')
        }
        
        return (
            <div className="w-screen h-auto relative">
                <div className="flex justify-between items-center px-2 py-2">
                    <div onClick={() => router.push(`/channel/${channel.event_id}`)} className="text-sky text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug flex items-center gap-x-2">
                        <div>Marvel Memes</div>
                        {/* <BookmarkIcon className="w-4 h-4 text-purpple"/> */}
                    </div>
                    <div className="text-sky flex gap-x-2">
                        <Link href="/channel/create">
                            <PlusCircleIcon className="w-6 h-6"/>
                        </Link>
                        <Popover.Root>
                            <Popover.Trigger asChild>
                                <EllipsisVerticalIcon className="w-6 h-6"/>
                            </Popover.Trigger>
                            <Popover.Portal>
                                <Popover.Content className="bg-sky rounded-2xl px-6 py-2 focus:outline-none" side='left' align='start' alignOffset={30}>
                                    <div onClick={() => router.push(`/channel/${channel.event_id}`)} className="text-white font-default font-semibold text-base">Details</div>
                                    {/* <div className="text-white font-default font-semibold text-base mt-2">Hide</div> */}
                                </Popover.Content>
                            </Popover.Portal>
                        </Popover.Root>
                    </div>
                </div>
                {/* <MyPostsChannel channel={channel} profile={profile}/> */}
                <div className="w-full fixed bottom-0 px-2 bg-white flex justify-center">
                    <div className="flex w-full items-center justify-center">
                        <Dialog.Root open={dialogOpen} onOpenChange={dialogOpen => setDialogOpen(!dialogOpen)}>
                            <Dialog.Trigger>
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
                                <Dialog.Overlay className="fixed inset-0 bg-white backdrop-blur"/>
                                <Dialog.Content className="fixed top-[20%] left-[5%] max-h-[85vh] w-[90vw] max-w-[450px]">
                                    <Dialog.Title>
                                    
                                    </Dialog.Title>
                                    <Dialog.Description>
                                        <div className="flex flex-col">
                                            <div>
                                                <div className="flex justify-end mt-2">
                                                    <button onClick={() => setDialogOpen(false)}>
                                                        <XCircleIcon className="w-8 h-8 text-purpple"/>
                                                    </button>
                                                </div>
                                                {image[0] && <img src={image[0].dataURL} alt="Preview" className="w-full h-60"/>}
                                            </div>
                                            <div className="flex w-full items-center fixed bottom-5 left-0 px-2">
                                                <input value={message} onChange={(e) => setMessage(e.target.value)} className="rounded-3xl w-full bg-gray-100 py-2 px-4" placeholder="Add a caption">
                                                </input>
                                                <div onClick={onSubmit} className="w-6 h-6 bg-purpple mx-2 rounded-full p-1 flex justify-center items-center">
                                                    <ArrowUpIcon className="text-white"/>
                                                </div>
                                            </div>
                                        </div>
                                    </Dialog.Description>
                                    {/* <Dialog.Close asChild className="text-purpple w-10 h-10" onClick={() => setDialogOpen(false)}>XXXX</Dialog.Close> */}
                                    {/* <Dialog.Close asChild>
                                        <button
                                            className="text-violet11 hover:bg-violet4 focus:shadow-violet7 absolute top-[10px] right-[10px] inline-flex h-[25px] w-[25px] appearance-none items-center justify-center rounded-full focus:shadow-[0_0_0_2px] focus:outline-none"
                                            aria-label="Close"
                                        >
                                            <Cross2Icon />
                                        </button>
                                    </Dialog.Close> */}
                                </Dialog.Content>
                            </Dialog.Portal>
                        </Dialog.Root>
                    </div>
                </div>
            </div>
        )
    }
)