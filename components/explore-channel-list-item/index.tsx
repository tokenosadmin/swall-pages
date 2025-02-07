
import axios from "axios";
import { CHANNEL_DETAILS_ROUTE, CHECK_MEMBER_ROLE_API_ROUTE, LICENSE_CAHNNEL_TOTAL_API_ROUTE, LICENSE_CAHNNEL_TOTAL_KV_API_ROUTE, MEMBER_CHANNEL_TOTAL_API_ROUTE, MEMBER_CHANNEL_TOTAL_KV_API_ROUTE, POST_CHANNEL_ROUTE } from "const";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import { HiMiniUserGroup } from "react-icons/hi2";
import { TbLicense } from "react-icons/tb";


export default function ExploreChannelsListItem({channel, myAddress}: {channel: any, myAddress: any}) {
    const router = useRouter()
    const [memberTotal, setMemberTotal] = useState(0)
    const [licenseTotal, setLicenseTotal] = useState(0)
    const [isMember, setIsMember] = useState(false)

    useEffect(() => {
        const getData = async () => {
            //console.log(JSON.stringify(channel))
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
                if (res.data) {
                    setIsMember(true)
                } else {
                    setIsMember(false)
                }
              })
              .catch((err) => console.log(err))

        }
        getData()
    }, [channel]);

    return (
        <div onClick={() => router.push(`${CHANNEL_DETAILS_ROUTE}/${channel.channel_event_id}/${channel.owner}/${myAddress}`)} key={channel.id} className="flex shadow-md mt-2 px-2 py-2 gap-x-2">
            <img src={channel.banner} className="w-36 h-24 rounded-xl"></img>
            <div className="flex flex-col w-full">
                <div className="flex justify-between items-center">
                    <div className="text-lg font-bold font-default text-purpple">{channel.channel_name}</div>
                    {/* <div className="bg-sky w-6 h-6 rounded-full flex justify-center items-center">
                        <FaRegBookmark  className="w-4 h-4 text-white"/>
                    </div> */}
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
        </div>
    )
}