import ChannelChatMessageMyItem from "components/channel-chat-message-item-my";
import ChannelChatMessageOtherItem from "components/channel-chat-message-item-other";
import useLiveCommunityMessages from "hooks/use-live-community-messages";
import Loading from "../loading";
import { useEffect, useState } from "react";



const ChannelChatMessagesList = ( {myProfile, channel} : {myProfile: any, channel: any} ) => {

    const communityMessages = useLiveCommunityMessages(channel.event_id);
    const [noMessages, setNoMessages] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (communityMessages.length === 0) {
                setNoMessages(true);
            }
        }, 120000); // 2 minutes in milliseconds
        return () => clearTimeout(timer);
    }, [communityMessages])

    return (
        <div className="pb-20">
            {/* {JSON.stringify(directMessages)} */}
            {communityMessages && communityMessages.length > 0 && communityMessages.map(m => (
                //console.log(m.creator + ' ' + myProfile?.pubkey),
                m.creator == myProfile?.pubkey ? (
                    <ChannelChatMessageMyItem key={m.id} message={m} myProfile={myProfile}/>
                ) : (
                    <ChannelChatMessageOtherItem key={m.id} message={m} myProfile={myProfile}/>
                )
            ))}
            {communityMessages && communityMessages.length == 0 && <div className="flex justify-center items-center h-screen">
                {noMessages ? <div className="text-zinc-500 text-sm font-normal font-default">No messages yet</div> 
                    : <Loading text="Loading messages..."/>}
            </div>}
        </div>
    )
}   

export default ChannelChatMessagesList;