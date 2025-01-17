import axios from "axios"
import { CHANNEL_SUFFIX, CHAT_DM_ROUTE, CONTACT_IN_SWALL_DETAILS_ROUTE, CONTACT_OUT_SWALL_DETAILS_ROUTE, DEFAULT_PICTURE, LICENSE_SUFFIX, 
    MEMBER_SUFFIX, PROFILE_GET_BY_EVENT_ID_API_ROUTE, TOTAL_KV_API_ROUTE } from "const"
import router from "next/router"
import { useEffect, useState } from "react"
import { truncate, truncateMiddle } from "utils/truncate"
import { LuChevronRight } from "react-icons/lu";
import { getProfileKV } from "client"
import moment from "moment"



export default function MyChatsDMItem( {chat }: {chat: any  } ) {

    const [profile, setProfile] = useState<any>(null)
    const [messageContent, setMessageContent] = useState(null)
    const [messageCaption, setMessageCaption] = useState(null)
    const [wrongFormat, setWrongFormat] = useState(false)

    useEffect(() => {
        const getProfile = async () => {
            //console.log(chat)
            let profile = await getProfileKV(chat.to_multisig_address)
            if (profile) {
                setProfile(profile)
                //console.log(profile)
            }
        }
        getProfile()
    }, [chat])

    useEffect(() => {
        // Check if message.content is already a JSON object or needs parsing
        let isValidJSON = false;
        try {
            //console.log(message.content);
            JSON.parse(chat.last_content);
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
        <div onClick={() => window.location.replace(`${CHAT_DM_ROUTE}/${chat.to_multisig_address}/${chat.from_multisig_address}`)} className="flex justify-between items-center border-b border-zinc-200 py-2">
            <div className="flex items-center w-full gap-x-2">
                { profile?.avatar ? (
                        <img src={profile?.avatar} alt="avatar" className="w-14 h-14 rounded-full" />
                    ) : (
                        <div className="w-14 h-14 rounded-full bg-zinc-200"></div>
                    )}
                {/* <div className="w-14 h-14 rounded-full bg-zinc-200"></div> */}
                <div className="flex flex-col">
                    <div className="text-zinc-500 text-xs font-normal font-default">{date}</div>
                    <div className="text-violet-900 text-base font-bold font-default">{profile?.full_name}</div>
                    <div className="text-sm font-normal font-default break-words">
                        {messageContent && <div>{truncate(messageContent, 40)}</div>}
                        {messageCaption && <div>{truncate(messageCaption, 40)}</div>}
                        {wrongFormat && <div></div>}
                    </div>
                </div>
            </div>
            <div className="w-8 h-8 text-zinc-500"><LuChevronRight /></div>
        </div>
    )
}   