import axios from "axios"
import { POST_DETAILS_ROUTE, POST_GET_BY_EVENT_ID_API_ROUTE } from "const"
import { useEffect, useState } from "react"
import { truncate, truncateMiddle } from "utils/truncate"
import { LuChevronRight } from "react-icons/lu";
import moment from "moment"

export default function MyChatsReplyItem( {chat, myProfile}: {chat: any, myProfile: any} ) {

   // const [profile, setProfile] = useState<any>(null)
    const [messageCaption, setMessageCaption] = useState<any>(null)
    const [messageContent, setMessageContent] = useState<any>(null)
    const [post, setPost] = useState<any>(null)
    const [postMessage, setPostMessage] = useState<any>(null)
    const [wrongFormat, setWrongFormat] = useState<any>(false)


    // useEffect(() => {
    //     const getProfile = async () => {
    //         //console.log(chat)
    //         let profile = await getProfileKV(chat.multisig_address)
    //         if (profile) {
    //             setProfile(profile)
    //            // console.log(profile)
    //         }
    //     }
    //     getProfile()
    // }, [chat])

    useEffect(() => {
        const getData= async () => {
            //console.log(chat)
            // let profile = await get
            // if (profile) {
            //     setProfile(profile)
            //    // console.log(profile)
            // }

            axios.post(POST_GET_BY_EVENT_ID_API_ROUTE, {
                event_id: chat.post_event_id
            }).then((res) => {
                //console.log(res)
                setPost(res.data)
            })
        }
        getData()
    }, [chat])

    useEffect(() => {
        // Check if message.content is already a JSON object or needs parsing
        let isValidJSON = false;
        try {
            //console.log(message.content);
            JSON.parse(chat.last_content);
            JSON.parse(post?.content);
            isValidJSON = true;
        } catch (e) {
            isValidJSON = false;
        }
        if (isValidJSON) {
            // const parsedMessage = JSON.parse(message.content);
            const parsedMessage = JSON.parse(chat.last_content);
            const parsedPost = JSON.parse(post?.content);
            //console.log(parsedMessage);
            if (parsedMessage.caption) {
                setMessageCaption(parsedMessage.caption)
            } 
            if (parsedMessage.message) {
                setMessageContent(parsedMessage.message)
            }
            if (parsedPost.message) {
                setPostMessage(parsedPost.message)
            }
        } else {
            setWrongFormat(true)
        }
    }, [chat, post]);

    const date = moment(chat.created_at).format('HH:mm DD/MM/YYYY');

    return (
        <div onClick={() => window.location.replace(`${POST_DETAILS_ROUTE}/${chat.post_event_id}/${post?.owner}`)} className="flex justify-between items-center border-b border-zinc-200 py-2">
            {/* <div className="flex items-center w-full gap-x-2"> */}
                {/* <div className="w-14 h-14 rounded-full bg-zinc-200"></div> */}
                <div className="flex flex-col">
                    <div className="text-zinc-500 text-xs font-normal font-default">{date}</div>
                    <div className="text-violet-900 text-base font-bold font-default">{ postMessage && truncate(postMessage, 40)}</div>
                    <div className="text-sm font-normal font-default break-all">
                        { messageContent && <div>{messageContent && truncate(messageContent, 40)}</div> }
                        { messageCaption && <div>{messageCaption && truncate(messageCaption, 40)}</div> }
                        { wrongFormat && <div></div> }
                    </div>
                </div>
            {/* </div> */}
            <div className="w-8 h-8 text-zinc-500"><LuChevronRight /></div>
        </div>
    )
}   