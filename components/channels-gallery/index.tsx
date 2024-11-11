import { PlusIcon } from "@heroicons/react/24/outline"
import { keysAtom } from "atoms"
import axios from "axios"
import { CHANNEL_GALLERY_API_ROUTE } from "const"
import { useAtom } from "jotai"
import { useEffect, useState } from "react"


export default function MyChannelsGallery({multisigAddress}: {multisigAddress: string}) {
    const [channels, setChannels] = useState<any[]>([])
    const [keys] = useAtom(keysAtom)
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const getData = async () => {
        axios
            .post(CHANNEL_GALLERY_API_ROUTE, { multisig_address: multisigAddress})
            .then((res) => {
                //console.log(res.data)
                setChannels(res.data.channels)
                setTotal(res.data.total)
            })
            .catch((err) => console.log(err))
            .finally(() => {
                setLoading(false)
            })
        }
        getData()
    }, [])

    if (total > 2) {
        let first = channels[0]
        let second = channels[1]
        return (
            <div className="flex gap-x-2">
                <div className="">
                    <img src={first.banner} className="w-32 h-32"/>
                </div>
                <div className="">
                    <img src={second.banner} className="w-32 h-32"/>
                </div>
                <div className="bg-purpple w-32 h-32 flex justify-center items-center">
                    <div className="text-white text-2xl font-bold font-default leading-none">{total} +</div>
                </div>
            </div>
        )
    }

    if (total === 2) {
        let first = channels[0]
        let second = channels[1]
        return (
            <div className="flex gap-x-2">
                <div className="">
                    <img src={first.banner} className="w-32 h-32"/>
                </div>
                <div className="">
                    <img src={second.banner} className="w-32 h-32"/>
                </div>
            </div>
        )
    }

    if (total === 1) {
        let first = channels[0]
        return (
            <div className="flex gap-x-2">
                <div className="">
                    <img src={first.banner} className="w-32 h-32"/>
                </div>
            </div>
        )
    }

    return (
        // <div className="flex flex-col gap-y-2 justify-center items-center">
        //     <div className="mt-10 text-zinc-500 text-xs font-bold font-default">No channels yet...</div>
        //     <div className="text-zinc-500 text-xs font-normal font-default">Create a channel to start sharing your memes and showcase them on your channel page!</div>
        // </div>
        <>
                <div className='text-center text-zinc-500 text-xs font-bold font-default mt-10'>No channels yet...</div>
                        <div className='text-zinc-500 text-xs font-normal font-default text-center'>Create a channel to share memes and chat with the community.</div>
                        <div className='flex justify-center px-4 mt-4'>
                            {/* <button className='bg-sky w-full rounded-xl py-4'>
                                <span className='text-white font-bold'>Add a Channel</span>
                            </button> */}
                            <div className="w-9 h-9 bg-sky rounded-full flex justify-center items-center">
                                <PlusIcon className="w-4 h-4 text-white"/>
                            </div>
                        </div>
        </>

    )
}