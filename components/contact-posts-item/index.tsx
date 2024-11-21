import { useEffect, useState } from "react"


const ContactPostsListItem = ({post, multisigAddress}: {post: any, multisigAddress: string}) => {
    const [attach, setAttach] = useState<string>("")

    useEffect(() => {
        let content = JSON.parse(post.content)
        setAttach(content.attach)
    }, [post])
    return (
        <div>
            {attach && <img src={attach} className="w-32 h-32"/>}
            {!attach && <div className="w-32 h-32 bg-gray-200 flex justify-center items-center">
                <div className="text-gray-500 text-2xl font-bold font-default leading-none">No Image</div>
            </div>}
        </div>
    )
}

export default ContactPostsListItem