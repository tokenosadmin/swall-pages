import ChannelChatMessageMyItem from "components/channel-chat-message-item-my";
import ChannelChatMessageOtherItem from "components/channel-chat-message-item-other";
import useLiveCommunityMessages from "hooks/use-live-community-messages";
import Loading from "../loading";
import { useEffect, useState } from "react";
import { useAtom } from "jotai";
import { communityMessagesAtom, ravenAtom } from "~/atoms";



const ChannelChatMessagesList = ( {myProfile, channel} : {myProfile: any, channel: any} ) => {

   // const communityMessages = useLiveCommunityMessages(channel.event_id);
    const [communityMessages, setCommunityMessages] = useAtom(communityMessagesAtom);
    const [noMessages, setNoMessages] = useState(false);
    const [loading, setLoading] = useState(true);
    const [raven] = useAtom(ravenAtom)


   useEffect(() => {
    // console.log('in reply messages list before fetch' + JSON.stringify(replies))
        raven?.fetchComunityMessages(channel.event_id).then(events => {
            setCommunityMessages(events)
            setLoading(false)
     })
     }, [channel, raven])

    // useEffect(() => {
    //     const timer = setTimeout(() => {
    //         if (communityMessages.length === 0) {
    //             setNoMessages(true);
    //         }
    //     }, 3000); // 2 minutes in milliseconds
    //     return () => clearTimeout(timer);
    // }, [communityMessages])
    if (loading) {
        return <Loading text="Loading messages..."/>
    }

    return (
        <div className="pb-20">
            {/* {JSON.stringify(directMessages)} */}
            {communityMessages && communityMessages.length > 0 && communityMessages.map(m => (
                console.log(m.pubkey + ' ' + myProfile?.pubkey),
                m.pubkey == myProfile?.pubkey ? (
                    <ChannelChatMessageMyItem key={m.id} message={m} myProfile={myProfile}/>
                ) : (
                    <ChannelChatMessageOtherItem key={m.id} message={m} myProfile={myProfile}/>
                )
            ))}
            {communityMessages && communityMessages.length == 0 && !loading && <div className="flex justify-center items-center h-screen">
                <div className="text-zinc-500 text-sm font-normal font-default">No messages yet</div> 
            </div>}
        </div>
    )
}   

export default ChannelChatMessagesList;