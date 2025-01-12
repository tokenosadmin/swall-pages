import { BookmarkIcon } from "@heroicons/react/24/outline";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import axios from "axios";
import { useAtom } from "jotai";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { TbLicense } from "react-icons/tb";
import { HiMiniUserGroup } from "react-icons/hi2";
import { CHANNEL_DETAILS_ROUTE, CHANNEL_ROLE_CHECK, CHECK_MEMBER_ROLE_API_ROUTE, LICENSE_CAHNNEL_TOTAL_API_ROUTE, LICENSE_CAHNNEL_TOTAL_KV_API_ROUTE, MEMBER_CHANNEL_TOTAL_API_ROUTE, MEMBER_CHANNEL_TOTAL_KV_API_ROUTE, POST_CHANNEL_ROUTE } from "const";
import { truncate } from "utils/truncate";
import { checkMemberRole } from "client";


export default function ChannelCarouselGrid({myAddress, channel}: {myAddress: any, channel: any}) {
    const router = useRouter()
    const [memberTotal, setMemberTotal] = useState(0)
    const [licenseTotal, setLicenseTotal] = useState(0)
    const [role, setRole] = useState<any>(null)
    const [isMember, setIsMember] = useState(false)
    //console.log(channel)

    useEffect(() => {
        const getData = async () => {

            axios
              .post(MEMBER_CHANNEL_TOTAL_KV_API_ROUTE, { channel_event_id: channel.channel_event_id })
              .then((res) => {
                //console.log(res.data)
                setMemberTotal(res.data) 
              })
              .catch((err) => console.log(err))

            axios
              .post(LICENSE_CAHNNEL_TOTAL_KV_API_ROUTE, { channel_event_id: channel.channel_event_id })
              .then((res) => {
                //console.log(res.data)
                setLicenseTotal(res.data)
              })
              .catch((err) => console.log(err))

            axios
              .post(CHECK_MEMBER_ROLE_API_ROUTE, { channel_event_id: channel.channel_event_id, owner: myAddress })
              .then((res) => {
                //console.log(res.data)
                if (res.data) {
                    setIsMember(true)
                } else {
                    setIsMember(false)
                }
              })
              .catch((err) => console.log(err))

        }
        getData()
    }, [myAddress, channel.channel_event_id]);

    // useEffect(() => {
    //     if (role && role.isMember) {
    //         //console.log(role)
    //         setIsMember(true)
    //     }
    // }, [role])

    return (
    <div onClick={() => router.push(`${CHANNEL_DETAILS_ROUTE}/${channel.channel_event_id}/${channel.owner}/${myAddress}`)} key={channel.id} 
    className='w-full h-full rounded-2xl bg-white hover:cursor-pointer p-2'>
        {/* <div className='bg-sky w-full h-40 rounded-2xl'></div> */}
        <img src={channel.banner} className="w-full h-[130px] rounded-2xl"></img>
        <div className="flex justify-between items-center mt-1">
            <div className="text-base font-bold font-default text-purpple">{ channel.channel_name && truncate(channel.channel_name, 30)}</div>
            {/* {isMember && (
                <div className="bg-sky w-6 h-6 rounded-full flex justify-center items-center">
                    <FaBookmark  className="w-4 h-4 text-white"/>
                </div>
            )}
            {!isMember && (
                <div className="bg-sky w-6 h-6 rounded-full flex justify-center items-center">
                    <FaRegBookmark  className="w-4 h-4 text-white"/>
                </div>
            )} */}
        </div>
        {/* <div className="flex items-center justify-between"> */}
            <div className="flex items-center gap-x-2 mt-1">
                <div>
                    <HiMiniUserGroup className="w-4 h-4 text-violet-950"/>
                </div>
                <div className="text-purpple text-sm font-normal font-default leading-tight">{memberTotal} members</div>
            </div>
            <div className="flex items-center gap-x-2 mt-1">
                <div>
                    <TbLicense className="w-5 h-5"/>
                </div>
                <div className="text-purpple text-sm font-normal font-default leading-tight">{licenseTotal} licenses</div>
            </div>
        {/* </div> */}
        </div>
    )
}