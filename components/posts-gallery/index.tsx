import { keysAtom } from "atoms"
import axios from "axios"
import { POST_GALLERY_API_ROUTE } from "const"
import { useAtom } from "jotai"
import { useEffect, useState } from "react"


export default function MyPostsGallery({multisigAddress}: {multisigAddress: string}) {
    const [posts, setPosts] = useState<any[]>([])
    const [keys] = useAtom(keysAtom)
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const getData = async () => {
        axios
            .post(POST_GALLERY_API_ROUTE, { multisig_address: multisigAddress})
            .then((res) => {
                //console.log(res.data)
                setPosts(res.data.posts)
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
        let first = posts[0]
        let parsed = JSON.parse(first.content)
        let second = posts[1]
        let parsed2 = JSON.parse(second.content)
        return (
            <div className="flex gap-x-2">
                <div className="">
                    <img src={parsed.attach} className="w-32 h-32"/>
                </div>
                <div className="">
                    <img src={parsed2.attach} className="w-32 h-32"/>
                </div>
                <div className="bg-purpple w-32 h-32 flex justify-center items-center">
                    <div className="text-white text-2xl font-bold font-default leading-none">{total} +</div>
                </div>
            </div>
        )
    }

    if (total === 2) {
        let first = posts[0]
        let parsed = JSON.parse(first.content)
        let second = posts[1]
        let parsed2 = JSON.parse(second.content)
        return (
            <div className="flex gap-x-2">
                <div className="">
                    <img src={parsed.attach} className="w-32 h-32"/>
                </div>
                <div className="">
                    <img src={parsed2.attach} className="w-32 h-32"/>
                </div>
            </div>
        )
    }

    if (total === 1) {
        let first = posts[0]
        let parsed = JSON.parse(first.content)
        return (
            <div className="flex gap-x-2">
                <div className="">
                    <img src={parsed.attach} className="w-32 h-32"/>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-y-2 justify-center items-center">
            <div className="mt-10 text-zinc-500 text-xs font-bold font-default">No posts yet...</div>
            <div className="text-zinc-500 text-xs font-normal font-default">Create a channel to start sharing your memes and showcase them on your channel page!</div>
        </div>
    )
}