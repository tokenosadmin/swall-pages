import { CircularProgress } from "@mui/material";
import { directMessagesAtom, ravenAtom } from "atoms";
import DmMessageMyItem from "components/dm-message-my-item";
import DmMessageOtherItem from "components/dm-message-other-item";
import Loading from "components/loading";
import useLiveDirectMessages from "hooks/use-live-direct-messages";
import { useAtom } from "jotai";
import { useEffect, useState } from "react";


const DMMessagesList = ( {toAddress, fromAddress, toProfile, fromProfile} 
    : {toAddress: string, fromAddress: string, toProfile: any, fromProfile: any} ) => {

   // const [directMessages] = useAtom(directMessagesAtom);
   //const directMessages = useLiveDirectMessages(toProfile?.pubkey)
   const [directMessages, setDirectMessages] = useAtom(directMessagesAtom)
   //const [toCurrentProfile, setToCurrentProfile] = useState<any>(null)
   //const [fromCurrentProfile, setFromCurrentProfile] = useState<any>(null)
   const [loading, setLoading] = useState<boolean>(true)
   const [noMessages, setNoMessages] = useState<boolean>(false)
   const [raven] = useAtom(ravenAtom)

   useEffect(() => {
    // console.log('in reply messages list before fetch' + JSON.stringify(replies))
        raven?.fetchDirectMessages(toProfile?.pubkey, fromProfile?.pubkey).then(events => {
            setDirectMessages(events)
            setLoading(false)
     })
     }, [toProfile, fromProfile, raven])
   
//    useEffect(() => {
//     raven?.fetchProfile(user.pubkey).then(profile => {
//         setExploredProfile(profile)
//     })
//     raven?.fetchDirectMessages(user.pubkey, myProfile.pubkey).then(events => {

//         if (events.length > 0) {
//             setInviteSent(true)
//         }
//     })
// }, [user])

//    useEffect(() => {
//     const timer = setTimeout(() => {
//         if (directMessages.length === 0) {
//             setNoMessages(true);
//         }
//     }, 6000); // 2 minutes in milliseconds

//         return () => clearTimeout(timer);
//     }, [directMessages])

    // useEffect(() => {
    //     if (toProfile) {
    //         setToCurrentProfile(toProfile)
    //     }
    //     if (fromProfile) {
    //         setFromCurrentProfile(fromProfile)
    //     }
    // }, [toProfile, fromProfile])

    // useEffect(() => {
    //     if (toCurrentProfile && fromCurrentProfile) {
    //         setLoading(false)
    //     }
    // }, [toCurrentProfile, fromCurrentProfile])

    if (loading) {
        return <Loading text="Loading messages..." />
    }

    return (
        <div className="pb-20">
            {directMessages && directMessages.length > 0 && directMessages.map((m: any) => (
                //console.log(m.creator + ' ' + fromProfile.pubkey),
                m.creator == fromProfile?.pubkey ? (
                    <DmMessageMyItem key={m.id} message={m} fromCurrentProfile={fromProfile}/>
                ) : (
                    <DmMessageOtherItem key={m.id} message={m} toCurrentProfile={toProfile}/>
                )
            ))}
            {directMessages && directMessages.length == 0 && !loading && <div className="flex justify-center items-center h-screen">
                <div className="text-zinc-500 text-sm font-normal font-default">No messages yet</div> 
            </div>}
        </div>
    )
}   

export default DMMessagesList;