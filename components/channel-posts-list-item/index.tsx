import { EllipsisHorizontalIcon } from "@heroicons/react/24/outline";
import { POST_DETAILS_ROUTE } from "const";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { FaGift } from "react-icons/fa";
import { FaFlag } from "react-icons/fa";
import { IoChatboxSharp } from "react-icons/io5";
import PostOriginal from '~/components/post-original';


export default function ChannelPostsListItem ({post, profile, owner}: {post: any, profile: any, owner: string}) {

    const router = useRouter();
    const [thumbnailImage, setThumbnailImage] = useState(null);
    const [originalImage, setOriginalImage] = useState(null);
    const [isOpen, setIsOpen] = useState(false);
    const [caption, setCaption] = useState('');
    useEffect(() => {
        //console.log('post ' + post)
        if (post) {
            let p = JSON.parse(post.content);
            setThumbnailImage(p.attach);
            if (p.attach_original) {
                setOriginalImage(p.attach_original);
            }
            setCaption(p.message);
        }
    }, [post])

    return (
    <div key={post?.event_id} className="flex flex-col w-full mt-4 border-b border-b-gray-400">
        <div className="flex justify-between items-center">
            <div className="flex gap-x-2 items-center">
                <div className="">
                    <img src={profile.avatar} className="w-6 h-6 rounded-full"/>
                </div>
                <div className="text-sky text-sm font-semibold font-default leading-tight">{profile.user_name}</div>
                <div className="text-sky text-sm font-normal font-default leading-tight">@{profile.full_name}</div>
            </div>
            <EllipsisHorizontalIcon className="w-6 h-6"/>
        </div>
        <div className="mt-2">
            <div className="text-zinc-500 text-base font-normal font-default leading-tight w-full break-words">{caption}</div>
            <div className="flex justify-center mt-2">
                {/* <div className=" bg-yellow"></div> */}
                <img onClick={() => setIsOpen(true)} src={thumbnailImage!} className="max-w-[370px] max-h-[370px]" />   
            </div>
            <PostOriginal isOpen={isOpen} onOpenChange={setIsOpen} originalImageUrl={originalImage!}/>
            <div className="flex gap-x-2 mt-2 justify-center pb-4">
                <div onClick={() => router.push(`${POST_DETAILS_ROUTE}/${post?.event_id}/${owner}`)} 
                className="px-2 rounded-2xl border border-sky justify-center items-center flex gap-x-2 py-1 group hover:cursor-pointer">
                    <div className="text-sky w-4 h-4 group-hover:text-sky/60"><IoChatboxSharp /></div>
                    <span className="text-sky text-sm font-bold group-hover:text-sky/60">Chat</span>
                    {/* <div className="bg-sky text-sm text-white font-bold rounded-full px-1 group-hover:bg-sky/60">99+</div> */}
                </div>
                {/* <div className="px-2 rounded-2xl border border-sky justify-center items-center flex gap-x-2 py-1 group">
                    <div className="text-sky w-4 h-4 group-hover:text-sky/60"><FaGift /></div>
                    <span className="text-sky text-sm font-bold group-hover:text-sky/60">Tip</span>
                    <div className="bg-sky text-sm text-white font-bold rounded-full px-1 group-hover:bg-sky/60">99+</div>
                </div>
                <div className="px-4 rounded-2xl border border-sky justify-center items-center flex gap-x-2 py-1 group">
                    <div className="text-sky w-4 h-4 group-hover:text-sky/60"><FaFlag /></div>
                    <span className="text-sky text-sm font-bold group-hover:text-sky/60">Block</span>
                </div> */}
            </div>
        </div>
        {/* <input type="file" className="hidden" id="upload">
        </input>
        <label htmlFor="upload">Upload File</label> */}
    </div>
    )
}