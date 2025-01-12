import { CircularProgress } from "@mui/material";
import { directMessagesAtom } from "atoms";
import DmMessageMyItem from "components/dm-message-my-item";
import DmMessageOtherItem from "components/dm-message-other-item";
import Loading from "components/loading";
import useLiveDirectMessages from "hooks/use-live-direct-messages";
import { useEffect, useState } from "react";


const DMMessagesList = ( {toAddress, fromAddress, toProfile, nostr, fromProfile} 
    : {toAddress: string, fromAddress: string, toProfile: any, nostr: any, fromProfile: any} ) => {

   // const [directMessages] = useAtom(directMessagesAtom);
   const directMessages = useLiveDirectMessages(toProfile?.pubkey)
   const [toCurrentProfile, setToCurrentProfile] = useState<any>(null)
   const [fromCurrentProfile, setFromCurrentProfile] = useState<any>(null)
   const [loading, setLoading] = useState<boolean>(true)
   const [noMessages, setNoMessages] = useState<boolean>(false)

   useEffect(() => {
    const timer = setTimeout(() => {
        if (directMessages.length === 0) {
            setNoMessages(true);
        }
    }, 120000); // 2 minutes in milliseconds

        return () => clearTimeout(timer);
    }, [directMessages])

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
        return <Loading text="Loading messages..." />
    }

    return (
        <div className="pb-20">
            {directMessages && directMessages.length > 0 && directMessages.map(m => (
                //console.log(m.creator + ' ' + fromProfile.pubkey),
                m.creator == fromCurrentProfile?.pubkey ? (
                    <DmMessageMyItem key={m.id} message={m} fromCurrentProfile={fromCurrentProfile}/>
                ) : (
                    <DmMessageOtherItem key={m.id} message={m} toCurrentProfile={toCurrentProfile}/>
                )
            ))}
            {directMessages && directMessages.length == 0 && <div className="flex justify-center items-center h-screen">
                {noMessages ? <div className="text-zinc-500 text-sm font-normal font-default">No messages yet</div> 
                    : <Loading text="Loading messages..."/>}
            </div>}
        </div>
    )
}   

export default DMMessagesList;