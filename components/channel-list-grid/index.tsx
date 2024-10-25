import { BookmarkIcon } from "@heroicons/react/24/outline";
import { keysAtom } from "atoms";
import axios from "axios";
import { useAtom } from "jotai";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";


export default function ChannelListGrid({channel}: {channel: any}) {
    const router = useRouter()
    const [keys] = useAtom(keysAtom)
    const [memberTotal, setMemberTotal] = useState(0)
    const [licenseTotal, setLicenseTotal] = useState(0)

    useEffect(() => {
        const getData = async () => {
            //console.log(JSON.stringify(channel))
            axios
              .post('/api/member/total', { pubkey: keys!.pub, channel_event_id: channel.channel_event_id })
              .then((res) => {
                //console.log(res.data)
                setMemberTotal(res.data.total) 
              })
              .catch((err) => console.log(err))

            axios
              .post('/api/license/total', { pubkey: keys!.pub, channel_event_id: channel.channel_event_id })
              .then((res) => {
                //console.log(res.data)
                setLicenseTotal(res.data.total)
              })
              .catch((err) => console.log(err))

        }
        getData()
    }, [keys!.pub]);

    return (
        <div onClick={() => router.push(`/channel/${channel.channel_event_id}`)} key={channel.id} className="flex shadow-md mt-2 px-2 py-2 gap-x-2">
            <img src={channel.banner} className="w-36 h-24 rounded-xl"></img>
            <div className="flex flex-col w-full">
                <div className="flex justify-between items-center">
                    <div className="text-lg font-bold font-default text-purpple">{channel.channel_name}</div>
                    <div className="bg-purpple w-5 h-5 rounded-full flex justify-center items-center">
                        <BookmarkIcon className="w-3 h-3 text-yellow"/>
                    </div>
                </div>
                <div className="flex items-center gap-x-2 mt-2">
                    <div className="isolate flex -space-x-1 overflow-hidden">
                            <img
                            alt=""
                            src="https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                            className="relative z-30 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                            />
                            <img
                            alt=""
                            src="https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                            className="relative z-20 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                            />
                            <img
                            alt=""
                            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2.25&w=256&h=256&q=80"
                            className="relative z-10 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                            />
                    </div>
                    <div className="text-purpple text-sm font-normal font-default leading-tight">{memberTotal} members</div>
                </div>
                <div className="flex items-center gap-x-2 mt-2">
                    <div className="isolate flex -space-x-1 overflow-hidden">
                            <img
                            alt=""
                            src="https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                            className="relative z-30 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                            />
                            <img
                            alt=""
                            src="https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                            className="relative z-20 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                            />
                            <img
                            alt=""
                            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2.25&w=256&h=256&q=80"
                            className="relative z-10 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                            />
                    </div>
                    <div className="text-purpple text-sm font-normal font-default leading-tight">{licenseTotal} licenses</div>
                </div>
            </div>
        </div>
    )
}