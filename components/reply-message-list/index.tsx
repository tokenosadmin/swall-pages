import { directMessagesAtom } from "atoms";
import ChannelChatMessageMyItem from "components/channel-chat-message-item-my";
import ChannelChatMessageOtherItem from "components/channel-chat-message-item-other";
import ReplyMessageMyItem from "components/reply-message-item-my";
import ReplyMessageOtherItem from "components/reply-message-item-other";
import useLiveReplies from "hooks/use-live-replies";
import { useAtom } from "jotai";
import { FaFlag, FaGift } from "react-icons/fa";
import { Profile } from "types";


const ReplyMessagesList = ({post, myProfile}: {post: any, myProfile: any}) => {

    const replies = useLiveReplies(post?.event_id)

    return (
        <div className="pb-20">
            {replies && replies.length > 0 && replies.map(m => (
                // console.log(m.creator + ' ' + fromProfile.pubkey),
                m.creator == myProfile?.pubkey ? (
                    <ReplyMessageMyItem key={m.id} message={m} myProfile={myProfile}/>
                ) : (
                    <ReplyMessageOtherItem key={m.id} message={m} myProfile={myProfile}/>
                )
            ))}
        </div>
    )
}   

export default ReplyMessagesList;