import axios from "axios"
import router from "next/router"
import { useEffect, useState } from "react"
import { truncate } from "utils/truncate"
import { LuChevronRight } from "react-icons/lu";
import { getProfileKV } from "client"
import { CHANNEL_GET_BY_EVENT_ID_API_ROUTE, CHAT_CHANNEL_ROUTE } from "const";
import moment from "moment";




export default function MyChatsChannelItem( {chat}: {chat: any} ) {

    const [messageContent, setMessageContent] = useState(null)
    const [messageCaption, setMessageCaption] = useState(null)
    const [channel, setChannel] = useState<any>(null)
    const [wrongFormat, setWrongFormat] = useState(false)

    useEffect(() => {
        const getData = async () => {
            axios.post(CHANNEL_GET_BY_EVENT_ID_API_ROUTE, {
                event_id: chat.channel_event_id
            }).then((res) => {
                //console.log(res)
                setChannel(res.data)
            })
        }
        getData()
    }, [chat])

    useEffect(() => {
        // Check if message.content is already a JSON object or needs parsing
        let isValidJSON = false;
        try {
            //console.log(message.content);
            //JSON.parse(chat.content);
            isValidJSON = true;
        } catch (e) {
            isValidJSON = false;
        }
        if (isValidJSON) {
            //const parsedMessage = JSON.parse(message.content);
            const parsedMessage = JSON.parse(chat.last_content);
            //console.log(parsedMessage);
            if (parsedMessage.caption) {
                setMessageCaption(parsedMessage.caption)
            } 
            if (parsedMessage.message) {
                setMessageContent(parsedMessage.message)
            }
        } else {
            setWrongFormat(true)
        }
    }, [chat]);

    const date = moment(chat.created_at).format('HH:mm DD/MM/YYYY');


    return (
        <div onClick={() => window.location.replace(`${CHAT_CHANNEL_ROUTE}/${chat.channel_event_id}/${channel?.owner}/${chat.multisig_address}`)} 
        className="flex justify-between items-center border-b border-zinc-200 py-2 group hover:bg-zinc-50">
            <div className="flex items-center w-full gap-x-2">
                { channel?.banner ? (
                    <img src={channel?.banner} alt="avatar" className="w-14 h-14 rounded-xl" />
                ) : (
                    <div className="w-14 h-14 rounded-xl bg-zinc-200"></div>
                )}
                <div className="flex flex-col">
                    <div className="text-zinc-500 text-xs font-normal font-default">{date}</div>
                    <div className="text-violet-900 text-base font-bold font-default">{channel?.channel_name}</div>
                    <div className="text-sm font-normal font-default break-all">
                        { messageContent && <div>{truncate(messageContent, 40)}</div> }
                        { messageCaption && <div>{truncate(messageCaption, 40)}</div> }
                        { wrongFormat && <div></div> }
                    </div>
                </div>
            </div>
            <div className="w-8 h-8 text-zinc-500"><LuChevronRight /></div>
        </div>
    )
}   