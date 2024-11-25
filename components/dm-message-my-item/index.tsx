
import { ravenAtom } from "atoms";
import { useAtom } from "jotai";
import { useEffect, useState } from "react";


export default function DmMessageMyItem({message, fromCurrentProfile} : {message: any, fromCurrentProfile: any}) {
    const [messageContent, setMessageContent] = useState(null)
    const [messageCaption, setMessageCaption] = useState(null)
    const [messageAttach, setMessageAttach] = useState(null)
    const [wrongFormat, setWrongFormat] = useState(false)
    const [raven] = useAtom(ravenAtom)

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
           // console.log(parsedMessage);
            if (parsedMessage.attach) {
                setMessageAttach(parsedMessage.attach)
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
    }, [message]);

    const handleDelete = () => {
        console.log(message)
        raven!.deleteEvents([message.id])
    }

    return (
        <div key={message.id} className="flex justify-end gap-x-2 mt-4 px-2 w-full">
            <div className="flex justify-end break-all">
                <div className="h-auto px-3.5 py-2.5 bg-violet-950 rounded-tl-xl rounded-bl-xl rounded-br-xl justify-start items-start gap-2 mt-2">
                    {messageContent && <div className=" text-white text-base font-normal font-default max-w-screen-sm break-all">{messageContent}</div>}
                    {messageCaption && <div className=" text-white text-base font-normal font-default max-w-screen-sm break-all">{messageCaption}</div>}
                    {messageAttach && <img src={messageAttach} alt='attach' className="w-full h-auto mt-2"/>}
                    {wrongFormat && <div className=" text-white text-base font-normal font-default max-w-screen-sm break-all">wrong format</div>}
                </div>
            </div>
            <img src={fromCurrentProfile?.avatar} alt='profile' className="w-10 h-10 rounded-full bg-zinc-200"/>
            {/* <button onClick={handleDelete}>delete</button> */}
        </div>
    )
}