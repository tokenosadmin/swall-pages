import { CircularProgress } from "@mui/material";
import { directMessagesAtom } from "atoms";
import useLiveDirectMessages from "hooks/use-live-direct-messages";
import { useAtom } from "jotai";
import { useEffect, useState } from "react";
import { FaFlag, FaGift } from "react-icons/fa";
import { Profile } from "types";

const communityMessages = [
    {
        id: 1,
        message: 'Why would doom take his xxx    xxxxxxxx    xxxxxxx   xxxxxxx   xxxx',
        caption: null,
        attach: null,
        me: true
    },
    {
        id: 2,
        message: 'Why would doom take his xxx    xxxxxxxx    xxxxxxx   xxxxxxx   xxxx',
        caption: null,
        attach: null,
        me: false
    }
]

const DMMessagesList = ( {toAddress, fromAddress, toProfile, nostr, fromProfile} 
    : {toAddress: string, fromAddress: string, toProfile: any, nostr: any, fromProfile: any} ) => {

   // const [directMessages] = useAtom(directMessagesAtom);
   const directMessages = useLiveDirectMessages(toProfile?.pubkey)
   const [toCurrentProfile, setToCurrentProfile] = useState<any>(null)
   const [fromCurrentProfile, setFromCurrentProfile] = useState<any>(null)
   const [loading, setLoading] = useState<boolean>(true)

   useEffect(() => {
    if (toProfile) {
        setToCurrentProfile(toProfile)
    }
    if (fromProfile) {
        setFromCurrentProfile(fromProfile)
    }
   }, [toProfile, fromProfile])

   useEffect(() => {
    if (toCurrentProfile && fromCurrentProfile) {
        setLoading(false)
    }
   }, [toCurrentProfile, fromCurrentProfile])

   if (loading) {
    return <div className="flex justify-center items-center h-screen"><CircularProgress /></div>
   }

    return (
        <div>
            {/* {JSON.stringify(directMessages)} */}
            {/* {JSON.stringify(toCurrentProfile)}
            {JSON.stringify(fromCurrentProfile)} */}
            {directMessages && directMessages.length > 0 ? directMessages.map(m => (
                //console.log(m.creator + ' ' + fromProfile.pubkey),
                m.creator == fromCurrentProfile?.pubkey ? (
                    <div key={m.id} className="flex justify-end mt-4 px-2 w-full">
                        <div className="flex justify-end gap-x-2 w-full">
                            <div className="flex flex-col">
                                {/* <div className="flex items-center justify-between pl-16">
                                    <div className="text-zinc-500 text-xs font-normal font-default">08:16 AM</div>
                                    <div className="text-violet-950 text-sm font-bold font-default">Rusty Russell</div>
                                </div> */}
                                <div className="flex pl-16">
                                    <div className="h-auto w-auto px-3.5 py-2.5 bg-violet-950 rounded-tl-xl rounded-bl-xl rounded-br-xl justify-start items-start gap-2 mt-2">
                                        {m.content && <div className="grow shrink basis-0 text-white text-sm font-normal font-default w-full break-words">{m.content}</div>}
                                        {/* {m.content && <div className="text-violet-950 text-sm font-normal font-default">{m.content}</div>}
                                        {m.content && <img src={m.content} className="mt-4"/>} */}
                                    </div>
                                </div>
                            </div>
                            <img src={fromCurrentProfile?.avatar} alt='profile' className="w-10 h-10 rounded-full bg-zinc-200"/>
                        </div>
                    </div>
                ) : (
                <div key={m.id} className="flex gap-x-2 mt-4 px-2">
                    <img src={toCurrentProfile?.avatar} alt='profile' className="w-10 h-10 rounded-full bg-zinc-200"/>
                    <div className="flex flex-col">
                        {/* <div className="flex items-center justify-between pr-16">
                            <div className="text-pupple text-sm font-bold font-default">Maggie Q</div>
                            <div className="text-zinc-500 text-xs font-normal font-default">08:16 AM</div>
                        </div> */}
                        <div className="flex pr-16">
                            <div className="h-auto w-auto px-3.5 py-2.5 bg-zinc-100 rounded-tr-xl rounded-bl-xl rounded-br-xl justify-start items-start gap-2 mt-2">
                                {m.content && <div className="grow shrink basis-0 text-violet-950 text-sm font-normal font-default w-full break-words">{m.content}</div>}
                                {/* {m.content && <div className="text-violet-950 text-sm font-normal font-default">{m.content}</div>}
                                {m.content && <img src={m.content} className="mt-4"/>} */}
                            </div>
                        </div>
                        {/* <div className="flex gap-x-2 mt-2"> */}
                            <div className="flex gap-x-2 mt-2">
                                <div className="px-2 rounded-2xl border border-sky justify-center items-center flex gap-x-2 py-1">
                                    <div className="text-sky w-4 h-4"><FaGift /></div>
                                    <span className="text-sky text-sm font-bold">Tip</span>
                                    <div className="bg-sky text-sm text-white font-bold rounded-full px-1">99+</div>
                                </div>
                                <div className="px-4 rounded-2xl border border-sky justify-center items-center flex gap-x-2 py-1">
                                    <div className="text-sky w-4 h-4"><FaFlag /></div>
                                    <span className="text-sky text-sm font-bold">Block</span>
                                </div>
                            </div>
                        {/* </div> */}
                    </div>
                </div>
                )
            )) : <div className="flex justify-center items-center h-screen">Start a conversation now</div>}
        </div>
    )
}   

export default DMMessagesList;