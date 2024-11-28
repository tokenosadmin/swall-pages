import { BookmarkIcon } from "@heroicons/react/24/outline";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import { keysAtom } from "atoms";
import axios from "axios";
import { useAtom } from "jotai";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { TbLicense } from "react-icons/tb";
import { HiMiniUserGroup } from "react-icons/hi2";
import { LICENSE_CAHNNEL_TOTAL_API_ROUTE, MEMBER_CHANNEL_TOTAL_API_ROUTE, POST_CHANNEL_ROUTE } from "const";


export default function ChannelCarouselGrid({multisigAddress, channel}: {multisigAddress: any, channel: any}) {
    const router = useRouter()
    const [memberTotal, setMemberTotal] = useState(0)
    const [licenseTotal, setLicenseTotal] = useState(0)

    //console.log(channel)

    useEffect(() => {
        const getData = async () => {

            axios
              .post(MEMBER_CHANNEL_TOTAL_API_ROUTE, { multisigAddress: multisigAddress, channel_event_id: channel.channel_event_id })
              .then((res) => {
                //console.log(res.data)
                setMemberTotal(res.data) 
              })
              .catch((err) => console.log(err))

            axios
              .post(LICENSE_CAHNNEL_TOTAL_API_ROUTE, { multisigAddress: multisigAddress, channel_event_id: channel.channel_event_id })
              .then((res) => {
                //console.log(res.data)
                setLicenseTotal(res.data)
              })
              .catch((err) => console.log(err))

        }
        getData()
    }, [multisigAddress, channel.channel_event_id]);

    return (
    <div onClick={() => router.push(`${POST_CHANNEL_ROUTE}/${channel.channel_event_id}/${channel.owner}`)} key={channel.id} className='w-auto h-auto mx-6 shadow-2xl rounded-2xl p-2 mb-4 bg-white'>
        {/* <div className='bg-sky w-full h-40 rounded-2xl'></div> */}
        <img src={channel.banner} className="w-full h-40 rounded-xl"></img>
        <div className="flex justify-between items-center mt-2">
            <div className="text-lg font-bold font-default text-purpple">{channel.channel_name}</div>
            <div className="bg-sky w-6 h-6 rounded-full flex justify-center items-center">
                <FaRegBookmark  className="w-4 h-4 text-white"/>
            </div>
        </div>
        <div className="flex items-center gap-x-2 mt-2">
            <div>
                 <HiMiniUserGroup className="w-4 h-4 text-violet-950"/>
            </div>
            <div className="text-purpple text-sm font-normal font-default leading-tight">{memberTotal} members</div>
        </div>
        <div className="flex items-center gap-x-2 mt-2">
            <div>
                <TbLicense className="w-5 h-5"/>
            </div>
            <div className="text-purpple text-sm font-normal font-default leading-tight">{licenseTotal} licenses</div>
        </div>
        </div>
    )
}