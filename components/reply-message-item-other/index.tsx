import { useEffect } from "react";
import { useState } from "react";
import { FaFlag } from "react-icons/fa";
import { FaGift } from "react-icons/fa";
import ChatImageOriginal from "../chat-image-original";
import { ravenAtom } from "~/atoms";
import { useAtom } from "jotai";


export default function ReplyMessageOtherItem({message, myProfile} : {message: any, myProfile: any}) {
    const [messageContent, setMessageContent] = useState<string>('')
    const [messageCaption, setMessageCaption] = useState<string>('')
    const [messageAttach, setMessageAttach] = useState<string>('')
    const [messageAttachOriginal, setMessageAttachOriginal] = useState<string>('')
    const [wrongFormat, setWrongFormat] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const [senderProfile, setSenderProfile] = useState<any>(null)
    const [raven] = useAtom(ravenAtom)

    const onOpenChange = (open: boolean) => {
        setIsOpen(open)
    }
    
    useEffect(() => {
        // Check if message.content is already a JSON object or needs parsing
        let isValidJSON = false;
        try {
            //console.log(message.content);
            JSON.parse(message.content);
            isValidJSON = true;
        } catch (e) {
            isValidJSON = false;
        }
        if (isValidJSON) {
            //const parsedMessage = JSON.parse(message.content);
            const parsedMessage = JSON.parse(message.content);
            //console.log('in reply message item other ' + JSON.stringify(message));
            if (parsedMessage.attach) {
                setMessageAttach(parsedMessage.attach)
            } 
            if (parsedMessage.attach_original) {
                setMessageAttachOriginal(parsedMessage.attach_original)
            }
            if (parsedMessage.caption) {
                setMessageCaption(parsedMessage.caption)
            } 
            if (parsedMessage.message) {
                setMessageContent(parsedMessage.message)
            }
        } else {
            setWrongFormat(true)
        }
        raven?.fetchProfile(message.pubkey).then(profile => {
            //console.log('in reply message item other ' + JSON.stringify(profile))
            setSenderProfile(profile)
        })
    }, [message]);
    
    return (
    <div key={message.id} className="flex gap-x-2 mt-4 px-2">
        <img src={senderProfile?.avatar} alt='profile' className="w-10 h-10 rounded-full bg-zinc-200"/>
        <div className="flex flex-col break-all">
            <div className="h-auto px-3.5 py-2.5 bg-zinc-100 text-violet-950 rounded-tr-xl rounded-bl-xl rounded-br-xl justify-start items-start gap-2 mt-2">
                {messageContent && <div className=" text-base font-normal font-default max-w-screen-sm break-all">{messageContent}</div>}
                {messageCaption && <div className=" text-base font-normal font-default max-w-screen-sm break-all">{messageCaption}</div>}
                {messageAttach && <img onClick={() => setIsOpen(true)} src={messageAttach} alt='attach' className="w-full h-auto mt-2"/>}
                {messageAttachOriginal && <ChatImageOriginal isOpen={isOpen} onOpenChange={onOpenChange} originalImageUrl={messageAttachOriginal}/>}
                {wrongFormat && <div className=" text-base font-normal font-default max-w-screen-sm break-all">wrong format</div>}
            </div>
            {/* <div className="flex gap-x-2 mt-2">
                <div className="px-2 rounded-2xl border border-sky justify-center items-center flex gap-x-2 py-1">
                    <div className="text-sky w-4 h-4"><FaGift /></div>
                    <span className="text-sky text-sm font-bold">Tip</span>
                    <div className="bg-sky text-sm text-white font-bold rounded-full px-1">99+</div>
                </div>
                <div className="px-4 rounded-2xl border border-sky justify-center items-center flex gap-x-2 py-1">
                    <div className="text-sky w-4 h-4"><FaFlag /></div>
                    <span className="text-sky text-sm font-bold">Block</span>
                </div>
            </div> */}
        </div>

    </div>
    )
}   