import { ArrowLeftIcon, MagnifyingGlassIcon, EllipsisVerticalIcon, EllipsisHorizontalIcon } from "@heroicons/react/24/outline"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { FaBookmark, FaFlag, FaGift } from "react-icons/fa";
import * as Popover from '@radix-ui/react-popover';
import { useRouter } from "next/router";
import { TbLicense } from "react-icons/tb";
import { HiMiniUserGroup } from "react-icons/hi2";
import ReplyMessagesList from "components/reply-message-list";
import ReplyMessageInput from "components/reply-message-input";
import { GetServerSideProps } from "next";
import { getNostrKV } from "client/nostr";
import { getPostByEventId, getProfileKV } from "client";
import { getChannelKV } from "client";
import { useEffect } from "react";
import { useState } from "react";
import { DEFAULT_AVATAR } from "const";
import { getMultisigKV } from "client/multisig";

const replies = [
    {
        avatar: "https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
        name: "John Doe",
        message: "Hello, how are you?",
        event_id: "1234567890",
        caption: "This is a caption",
        attach: "https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
    }
]

const post = {
    caption: "This is a caption",
    image: "https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
}

// const profile = {
//     avatar: "https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
//     user_name: "JohnDoe0827",
//     full_name: "John Doe",
//     timestamp: "2024-01-01 00:00:00"
// }

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    //const id = context.query.id;
    //console.log('in channel details ' + JSON.stringify(slug))
    // let multisigAddress = ''
    // if ( context.query.multisigAddress ) {
    //     multisigAddress = context.query.multisigAddress as string
    //     console.log('in channel details ' + multisigAddress)
    // }
    let post_id = slug[0]
    let multisigAddress = slug[1]
    //console.log('in channel details ' + channel_id + ' ' + multisigAddress)
    let nostr = await getNostrKV(multisigAddress)
    let post = await getPostByEventId(post_id)
   // console.log('in post details ' + JSON.stringify(post))
    let channel = await getChannelKV(multisigAddress, post.channel_event_id)
    let profile = await getProfileKV(multisigAddress, nostr.pub)
    //console.log('in post channel details ' + JSON.stringify(profile))

    return { props: { multisigAddress: multisigAddress, channel: channel, 
        profile: profile, post: post } };
}

export default withZkLoginSessionRequired(
    ({session, owner, channel, post, profile} 
    : {session: any, owner: string, channel: any, post: any, profile: any}) => {
        const router = useRouter()
        //console.log('in post details ' + JSON.stringify(profile))
        const {user} = session
        const [image, setImage] = useState(null);
        const [caption, setCaption] = useState('');
        const [myProfile, setMyProfile] = useState(null);
        const [nostr, setNostr] = useState(null);
        const [loading, setLoading] = useState(true);
        const [multisigAddress, setMultisigAddress] = useState(null);

        useEffect(() => {
            //console.log('post ' + post.content)
            let p = JSON.parse(post.content);
            setImage(p.attach);
            setCaption(p.message);
        }, [post])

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
                }
            }
            getData()
            setLoading(false)
        }, [user.wallet])


        return (
            <div className="w-screen h-auto">
                <div className="flex justify-between items-center px-2 py-2">
                    <div onClick={() => router.push(`/post/channel/${channel?.event_id}/${owner}`)} className="text-sky text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug flex items-center gap-x-2">
                        <div className="text-sky text-center text-lg font-bold font-default">{channel?.channel_name}</div>
                    </div>
                    <div className="text-sky flex gap-x-2">
                        <MagnifyingGlassIcon className="w-6 h-6"/>
                        <Popover.Root>
                            <Popover.Trigger asChild>
                                <EllipsisVerticalIcon className="w-6 h-6"/>
                            </Popover.Trigger>
                            <Popover.Portal>
                                <Popover.Content className="bg-sky rounded-2xl px-6 py-2 focus:outline-none" side='left' align='start' alignOffset={30}>
                                    <div className="text-white font-default font-semibold text-base">Save</div>
                                    <div className="text-white font-default font-semibold text-base mt-2">Hide</div>
                                </Popover.Content>
                            </Popover.Portal>
                        </Popover.Root>
                    </div>
                </div>
                {/* <div className="bg-yellow p-2">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-x-2">
                            <div>
                                <HiMiniUserGroup className="w-4 h-4 text-violet-950"/>
                            </div>
                            <div className="text-violet-950 text-sm font-normal font-default leading-tight">{memberTotal} members</div>
                        </div>
                        <div className="flex items-center gap-x-2">
                            <div>
                                <TbLicense className="w-4 h-4 text-violet-950"/>
                            </div>
                            <div className="text-violet-950 text-sm font-normal font-default leading-tight">{licenseTotal} licenses</div>
                        </div>
                        <div className="rounded-full bg-sky p-1">
                            <FaBookmark className="w-4 h-4 text-white"/>
                        </div>
                    </div>
                </div> */}
                <div className="flex flex-col w-full mt-4 border-b-2 border-b-gray-300 px-2">
                    <div className="flex justify-between items-center">
                        <div className="flex gap-x-2 items-center">
                            {/* <div className="bg-yellow w-6 h-6 rounded-full"></div> */}
                            <img className=" w-6 h-6 rounded-full" src={profile.avatar}/>
                            <div className="text-sky text-sm font-semibold font-default leading-tight">{profile.full_name}</div>
                            <div className="text-sky text-sm font-normal font-default leading-tight">@{profile.user_name}</div>
                            
                        </div>
                        <div className="flex items-center gap-x-2">
                            <div className="text-zinc-400 text-xs font-normal font-default leading-tight">{profile.timestamp}</div>
                            <EllipsisHorizontalIcon className="w-6 h-6"/>
                        </div>
                        
                    </div>
                    <div className="text-zinc-500 text-base font-normal font-default leading-tight w-full break-words mt-2">
                        {caption}
                    </div>
                    {image ? (
                        <div className="flex justify-center mt-2">
                            <img src={image} className="w-52 h-64" />
                        </div>
                    ) : (
                        <div className="flex justify-center mt-2">
                            <img src={DEFAULT_AVATAR} className="w-52 h-64" />
                        </div>
                    )}
                    <div className="flex gap-x-2 my-4">
                        <div className="px-2 rounded-2xl border border-sky justify-center items-center flex gap-x-2 py-1">
                            <div className="text-sky w-4 h-4"><FaGift /></div>
                            <span className="text-sky text-sm font-bold">Tip</span>
                            <div className="bg-sky text-sm text-white font-bold rounded-full px-1">99+</div>
                        </div>
                        <div className="px-4 rounded-2xl border border-sky justify-center items-center flex gap-x-2 py-1">
                            <div className="text-sky w-4 h-4"><FaFlag /></div>
                            <span className="text-sky text-sm font-bold">Block</span>
                        </div>
                    </div>
                </div>
                <div className="px-2 pb-14">
                    {/* {replies && replies.length > 0 && replies.map(r => (
                        <div key={r.event_id} className="flex gap-x-2 mt-4">
                            <img src={r.avatar} className="w-10 h-10 rounded-full"/>
                            <div className="">
                                <div className="text-pupple text-sm font-semibold font-default">{r.name}</div>
                                <div className="h-auto w-auto px-3.5 py-2.5 bg-gray-100 rounded-tr-lg rounded-bl-lg rounded-br-lg justify-start items-start gap-2 mt-2">
                                    {r.message && <div className="grow shrink basis-0 text-violet-950 text-sm font-normal font-default">{r.message}</div>}
                                    {r.caption && <div className="text-violet-950 text-sm font-normal font-default">{r.caption}</div>}
                                    {r.attach && <img src={r.attach} className="mt-4"/>}
                                </div>
                                <div className="flex justify-between mt-2">
                                    <div className="flex gap-x-2">
                                        <div className="bg-yellow rounded-xl px-6 py-0.5">
                                            <span className="text-purpple text-xs font-default">Tip</span>
                                        </div>
                                        <div className="bg-yellow rounded-3xl px-4 py-0.5">
                                        <span className="text-purpple text-xs font-default">Report</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))} */}
                    <ReplyMessagesList post={post} myProfile={myProfile}/>
                </div>
                <div className="w-screen fixed bottom-0 px-2 bg-white">
                    <ReplyMessageInput post={post} channel={channel} multisigAddress={multisigAddress} owner={owner} myProfile={myProfile} user={user} nostr={nostr}/>
                </div>
            </div>
        )
        
       
    }
)