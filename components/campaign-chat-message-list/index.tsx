import ChannelChatMessageMyItem from "components/channel-chat-message-item-my";
import ChannelChatMessageOtherItem from "components/channel-chat-message-item-other";
import useLiveCommunityMessages from "hooks/use-live-community-messages";



const CampaignChatMessagesList = ( {myProfile, campaign} : {myProfile: any, campaign: any} ) => {

    const communityMessages = useLiveCommunityMessages(campaign.event_id);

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
        </div>
    )
}   

export default CampaignChatMessagesList;