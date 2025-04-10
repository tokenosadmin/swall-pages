
import ReplyMessageMyItem from "components/reply-message-item-my";
import ReplyMessageOtherItem from "components/reply-message-item-other";
import useLiveReplies from "hooks/use-live-replies";

import Loading from "../loading";
import { useEffect, useState } from "react";
import { ravenAtom, ravenStatusAtom, replyAtom } from "~/atoms";
import { useAtom } from "jotai";


const ReplyMessagesList = ({post, myProfile}: {post: any, myProfile: any}) => {

    //const replies = useLiveReplies(post?.event_id)
    const [noMessages, setNoMessages] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [raven] = useAtom(ravenAtom)
    const [replies, setReplies] = useAtom(replyAtom)
   // const [ravenStatus, setRavenStatus] = useAtom(ravenStatusAtom);

    useEffect(() => {
       // console.log('in reply messages list before fetch' + JSON.stringify(replies))
        raven?.fetchReplies(post?.event_id).then(events => {
        // console.log('in explore contact item ' + user.pubkey)
            // console.log(myProfile.pubkey)
        // console.log('in explore contact item ' + myProfile.pubkey)
           // console.log('in reply messages list' + JSON.stringify(events))
            //if (events.length > 0) {
                setReplies(events)
            //}
            setIsLoading(false)
        })
        }, [post, raven])

    // useEffect(() => {
    //     const timer = setTimeout(() => {
    //         if (replies.length === 0) {
    //             setNoMessages(true);
    //         } else {
    //             setNoMessages(false);
    //         }
    //         setIsLoading(false);
    //     }, 10000); // 5 sec in milliseconds

    //     return () => clearTimeout(timer);
    // }, [replies]);

    if (isLoading) {
        return <Loading text="Loading messages..."/>
    }

    return (
        <div className="pb-20">
            {replies && replies.length > 0 && replies.map(m => (
                m.pubkey == myProfile?.pubkey ? (
                    <>
                        <ReplyMessageMyItem key={m.id} message={m} myProfile={myProfile}/>
                        {/* {'m.pubkey' + m.pubkey}
                        {'myProfile?.pubkey' + myProfile?.pubkey} */}
                    </>
                    
                ) : (
                    <>
                    <ReplyMessageOtherItem key={m.id} message={m} myProfile={myProfile}/>
                    {/* {'m ' + JSON.stringify(m)}
                    {'myProfile?.pubkey' + myProfile?.pubkey} */}
                    </>
                )
                
            ))}
            {replies && replies.length == 0 && !isLoading && <div className="flex justify-center items-center h-screen">
                <div className="text-zinc-500 text-sm font-normal font-default">No messages yet</div> 
            </div>}
        </div>
    )
}   

export default ReplyMessagesList;