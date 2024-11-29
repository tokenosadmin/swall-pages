import { ArrowLeftIcon, PlusCircleIcon, EllipsisVerticalIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import * as Popover from '@radix-ui/react-popover';
import { useRouter } from "next/router";
import * as Dialog from '@radix-ui/react-dialog';
import ImageUploading from 'react-images-uploading'
import { PlusIcon, XCircleIcon, ArrowUpIcon } from "@heroicons/react/24/outline";
import { MdOutlineChatBubbleOutline, MdSearch } from "react-icons/md";
import { LuPlus, LuTv } from "react-icons/lu"
import { CHANNEL_CREATOR_BIO_ROUTE, CHANNEL_DETAILS_ROUTE, CHANNEL_OVERVIEW_ROUTE, CHECK_CREATOR_ROLE_API_ROUTE, CHECK_LICENSE_ROLE_API_ROUTE, CHECK_MEMBER_ROLE_API_ROUTE, LICENSE_CAHNNEL_TOTAL_API_ROUTE, MEMBER_CHANNEL_TOTAL_API_ROUTE, POST_CHANNEL_ROUTE, POST_MUTATE_API_ROUTE } from "const";
import { useEffect, useState } from "react";
import { CHANNEL_CREATE_ROUTE } from "const";
import { GetServerSideProps } from "next";
import { getNostrKV } from "client/nostr";
import { getMemberTotal, getLicenseTotal, getProfileKV, checkRole, getLicenseTotalKV, getMemberTotalKV, fetchPost } from "client";
import { getChannelKV } from "client";
import { IoMdSend } from "react-icons/io";
import { useAtom } from "jotai";
import { ravenAtom } from "atoms";
import ChannelPostsList from "components/channel-posts-list";
import { HiMiniUserGroup } from "react-icons/hi2";
import { TbLicense } from "react-icons/tb";
import axios from "axios";
import { FaBookmark } from "react-icons/fa";
import { truncateMiddle } from "utils/truncate";
import { getMultisigKV } from "client/multisig";

const ImageUploadingButton = ({ value, onChange, ...props }: {value: any, onChange: any}) => {
    return (
      <ImageUploading value={value} onChange={onChange}>
        {({ onImageUpload, onImageUpdate }) => (
            <div className="w-screen px-6"
            onClick={value ? onImageUpload : () => onImageUpdate(0)}
            {...props}
            >
                <div className=" bg-sky w-full px-5 flex justify-center items-center gap-x-2 py-2 rounded-2xl">
                    <PlusIcon className="h-6 w-6 text-xl font-extrabold text-white"/>
                    <div className="text-xl font-extrabold font-default leading-none text-white">Create Post</div>
                </div>
            </div>
        )}
      </ImageUploading>
    );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let channel_id = slug[0]
    let owner = slug[1]
    //console.log('in channel details ' + channel_id + ' ' + owner)
    let nostr = await getNostrKV(owner)

    let license = null
    let channel = await getChannelKV(owner, channel_id)
    let profile = await getProfileKV(owner, nostr.pub)

    let memberTotal = await getMemberTotalKV(channel_id)
    let licenseTotal = await getLicenseTotalKV(channel_id)
    //console.log('in post channel details ' + JSON.stringify(profile))


    return { props: { owner: owner, channel: channel, 
        profile: profile,license: license, memberTotal: memberTotal, licenseTotal: licenseTotal } };
}


export default withZkLoginSessionRequired(
    ({session, owner, channel, profile, memberTotal, licenseTotal} 
    : {session: any, owner: string, nostr: any, channel: any, profile: any, memberTotal: number, licenseTotal: number}) => {
        const { user } = session      
        const router = useRouter();
        const [dialogOpen, setDialogOpen] = useState<boolean>(false);
        const [image, setImage] = useState<any>([]);
        const [message, setMessage] = useState<string>('');
        const [multisigAddress, setMultisigAddress] = useState<string>('')
        const [nostr, setNostr] = useState<any>(null)
        const [myProfile, setMyProfile] = useState<any>(null)
        const [loading, setLoading] = useState(true)
        const [isCreator, setIsCreator] = useState(false)
        const [isLicenseHolder, setIsLicenseHolder] = useState(false)
        const [isMember, setIsMember] = useState(false)

        const [raven] = useAtom(ravenAtom)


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
                let data = JSON.stringify({attach, message})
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
                        pubkey: nostr!.pub,
                        current_address: user.wallet,
                        multisig_address: multisigAddress,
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
                window.location.href = `${POST_CHANNEL_ROUTE}/${channel.event_id}/${owner}`
            } catch (err) {
                console.error(err)
                //alert(err)
            }
        }

        useEffect(() => {
            const getData = async () => {
                if (user.wallet) {
                    let multisigAddress = await getMultisigKV(user.wallet)
                    if (multisigAddress) {
                        setMultisigAddress(multisigAddress)
                    }
                    let nostr = await getNostrKV(multisigAddress)
                    if (nostr) {
                        setNostr(nostr)
                    }
                    let myProfile = await getProfileKV(multisigAddress, nostr.pub)
                    if (myProfile) {
                        setMyProfile(myProfile)
                    }

                    let isCreator = await fetchPost(CHECK_CREATOR_ROLE_API_ROUTE, {channel_event_id: channel.event_id, owner: multisigAddress})
                    if (isCreator) {
                        setIsCreator(true)
                    }
                    let isLicenseHolder = await fetchPost(CHECK_LICENSE_ROLE_API_ROUTE, {channel_event_id: channel.event_id, owner: multisigAddress})
                    if (isLicenseHolder) {
                        setIsLicenseHolder(true)
                    }
                    let isMember = await fetchPost(CHECK_MEMBER_ROLE_API_ROUTE, {channel_event_id: channel.event_id, owner: multisigAddress})
                    if (isMember) {
                        setIsMember(true)
                    }
                }
            }
            getData()
            setLoading(false)
        }, [user.wallet])
        
        return (
            <div className="w-screen h-auto relative">
                <div className="grid grid-cols-3 p-2">
                    <div onClick={() => router.back()} className="text-sky text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="flex justify-center gap-x-2 items-center">
                        <div className="text-sky text-lg font-bold font-default leading-snug">{truncateMiddle(channel?.channel_name, 15, '...')}</div>
                        
                    </div>
                    <div className="flex justify-end gap-x-2">
                        <MdOutlineChatBubbleOutline className="w-6 h-6 text-sky"/>
                        <LuPlus  onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}`)} className="w-6 h-6 text-sky"/>
                        <Popover.Root>
                            <Popover.Trigger asChild>
                                <EllipsisVerticalIcon className="w-6 h-6 text-sky"/>
                            </Popover.Trigger>
                            <Popover.Portal>
                                <Popover.Content className="bg-sky rounded-md focus:outline-none" side='left' align='start' alignOffset={30}>
                                    <div className="border-b border-white flex items-center px-2 py-1">
                                        <MagnifyingGlassIcon className="w-5 h-5 text-white"/>
                                        <div className="text-white font-default font-semibold text-base px-2 py-1">Search</div>
                                    </div>
                                    <div onClick={() => window.location.replace(`${CHANNEL_DETAILS_ROUTE}/${channel.event_id}/${owner}`)} className="border-b border-white">
                                        <div className="text-white font-default font-semibold text-base px-2 py-1">About Channel</div>
                                    </div>
                                    <div onClick={() => window.location.replace(`${CHANNEL_CREATOR_BIO_ROUTE}/${channel.event_id}/${owner}`)} className="text-white font-default font-semibold text-base px-2 py-1">Creator Bio</div>
                                </Popover.Content>
                            </Popover.Portal>
                        </Popover.Root>  
                    </div>
                </div>
                <div className="flex justify-around items-center mt-2 bg-yellow p-2">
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
                    <div className="bg-sky w-6 h-6 rounded-full flex justify-center items-center">
                        <FaBookmark  className="w-4 h-4 text-white"/>
                    </div>
                </div>
                <ChannelPostsList owner={owner} multisigAddress={multisigAddress} channel={channel} profile={profile}/>
                {/* <MyPostsChannel channel={channel} profile={profile}/> */}
                {!isCreator && !isMember && !isLicenseHolder && <div className="text-purpple text-base font-normal font-default px-8 text-center">Join Channel</div>}
                {!isCreator && isMember && isLicenseHolder && <div className="text-purpple text-base font-normal font-default px-8 text-center">Sell License</div>}
                {!isCreator && isMember && !isLicenseHolder && <div className="text-purpple text-base font-normal font-default px-8 text-center">Buy License</div>}
                {isCreator && <div className="w-full fixed bottom-0 px-2 bg-white flex justify-center">
                    <div className="flex w-full items-center justify-center">
                        <Dialog.Root open={dialogOpen} onOpenChange={dialogOpen => setDialogOpen(!dialogOpen)}>
                            <Dialog.Trigger>
                                {!dialogOpen && <ImageUploadingButton
                                    value={image}
                                    onChange={(newImage: any) => {
                                        //console.log('upload on change')
                                        setDialogOpen(true);
                                        setImage(newImage);
                                    }}
                                >
                                    {/* <PostPreview image={image.length > 0 && image[0]} open={dialogOpen} onComplete={undefined} /> */}
                                </ImageUploadingButton>}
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
                                                <input value={message} onChange={(e) => setMessage(e.target.value)} className="rounded-3xl w-full bg-gray-100 py-2 px-4 focus:outline-none" placeholder="Add a caption">
                                                </input>
                                                <div onClick={onSubmit} className="mx-2 rounded-full p-1 flex justify-center items-center">
                                                    <IoMdSend className="text-sky w-8 h-8"/>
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
                </div>}
            </div>
        )
    }
)