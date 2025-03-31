
import ReplyMessageMyItem from "components/reply-message-item-my";
import ReplyMessageOtherItem from "components/reply-message-item-other";
import useLiveReplies from "hooks/use-live-replies";

import Loading from "../loading";
import { useEffect, useState } from "react";
import { ravenStatusAtom } from "~/atoms";
import { useAtom } from "jotai";


const ReplyMessagesList = ({post, myProfile}: {post: any, myProfile: any}) => {

    const replies = useLiveReplies(post?.event_id)
    const [noMessages, setNoMessages] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
   // const [ravenStatus, setRavenStatus] = useAtom(ravenStatusAtom);


    useEffect(() => {
        const timer = setTimeout(() => {
            if (replies.length === 0) {
                setNoMessages(true);
            } else {
                setNoMessages(false);
            }
            setIsLoading(false);
        }, 10000); // 5 sec in milliseconds

        return () => clearTimeout(timer);
    }, [replies]);

    if (isLoading) {
        return <Loading text="Loading messages..."/>
    }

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
            {replies && replies.length == 0 && noMessages && <div className="flex justify-center items-center h-screen">
                <div className="text-zinc-500 text-sm font-normal font-default">No messages yet</div> 
            </div>}
        </div>
    )
}   

export default ReplyMessagesList;