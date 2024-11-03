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
        <div className="flex gap-x-2">
            no channels
        </div>
    )
}