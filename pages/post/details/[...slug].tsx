import { ArrowLeftIcon, MagnifyingGlassIcon, EllipsisVerticalIcon, EllipsisHorizontalIcon } from "@heroicons/react/24/outline"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { FaBookmark, FaFlag, FaGift } from "react-icons/fa";
import * as Popover from '@radix-ui/react-popover';
import { useRouter } from "next/router";
import ReplyMessagesList from "components/reply-message-list";
import ReplyMessageInput from "components/reply-message-input";
import { GetServerSideProps } from "next";
import { getNostrKV } from "client/nostr";
import { getPostByEventId, getProfileKV } from "client";
import { getChannelKV } from "client";
import { useEffect } from "react";
import { useState } from "react";
import { DEFAULT_AVATAR, POST_CHANNEL_ROUTE } from "const";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";


export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };

    let post_id = slug[0]
    let owner = slug[1]
    //console.log('in channel details ' + channel_id + ' ' + multisigAddress)
    let post = await getPostByEventId(post_id)
   // console.log('in post details ' + JSON.stringify(post))
    let channel = await getChannelKV(owner, post.channel_event_id)
    let profile = await getProfileKV(owner)
    //console.log('in post channel details ' + JSON.stringify(profile))

    return { props: { owner: owner, channel: channel , 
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
                    let myProfile = await getProfileKV(multisigAddress)
                    if (myProfile) {
                        setMyProfile(myProfile)
                    }
                }
            }
            getData()
            setLoading(false)
        }, [user.wallet])

        if (loading) {
            return <Loading text="Loading post details..."/>
        }

        return (
            <div className="w-screen h-auto">
                <div className="flex justify-between items-center px-2 py-2">
                    <div onClick={() => router.push(`${POST_CHANNEL_ROUTE}/${channel?.event_id}/${owner}/${multisigAddress}`)} className="text-sky text-sm font-bold font-default leading-snug">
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
                    <ReplyMessagesList post={post} myProfile={myProfile}/>
                </div>
                <div className="w-screen fixed bottom-0 px-2 bg-white">
                    <ReplyMessageInput post={post} channel={channel} multisigAddress={multisigAddress} owner={owner} myProfile={myProfile} user={user} nostr={nostr}/>
                </div>
            </div>
        )
        
       
    }
)