import { EllipsisHorizontalIcon } from "@heroicons/react/24/outline";
import { POST_DETAILS_ROUTE } from "const";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { FaGift } from "react-icons/fa";
import { FaFlag } from "react-icons/fa";
import { IoChatboxSharp } from "react-icons/io5";


export default function CampaignPostItem ({post, profile, owner}: {post: any, profile: any, owner: string}) {

    const router = useRouter();
    const [image, setImage] = useState(null);
    const [caption, setCaption] = useState('');
    useEffect(() => {
        //console.log('post ' + post)
        if (post) {
            let p = JSON.parse(post.content);
            setImage(p.attach);
            setCaption(p.message);
        }
    }, [post])

    return (
    <div key={post?.event_id} className="flex flex-col w-full mt-4 border-b border-b-gray-400 px-2">
        <div className="flex justify-between items-center">
            <div className="flex gap-x-2 items-center">
                <div className="">
                    <img src={profile.avatar} className="w-6 h-6 rounded-full"/>
                </div>
                <div className="text-sky text-sm font-semibold font-default leading-tight">{profile.user_name}</div>
                <div className="text-sky text-sm font-normal font-default leading-tight">@{profile.full_name}</div>
            </div>
            {/* <EllipsisHorizontalIcon className="w-6 h-6"/> */}
        </div>
        <div className="mt-2">
            <div className="text-zinc-500 text-base font-normal font-default leading-tight w-full break-words">{caption}</div>
            <div className="flex justify-center mt-2">
                {/* <div className=" bg-yellow"></div> */}
                <img src={image!} className="w-52 h-64" />
            </div>
        </div>
    </div>
    )
}