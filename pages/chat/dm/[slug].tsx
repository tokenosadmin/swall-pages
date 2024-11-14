import { ArrowLeftIcon, ArrowUpIcon, BookmarkIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import ChatMessagesList from "components/dm-messages-list"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { LuChevronRight } from "react-icons/lu"

import MessageInput from "components/dm-message-input";
import { getProfileKV } from "client";
import { GetServerSideProps } from "next";
import { getNostrKV } from "client/nostr";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    const fromAddress = context.query.multisigAddress
    let nostrRes = await getNostrKV(fromAddress)

    let toAddress = slug

    let toProfileRes = await getProfileKV(toAddress, nostrRes.pub)
    let fromProfileRes = await getProfileKV(fromAddress, nostrRes.pub)

    let toProfile = null
    let fromProfile = null
    let nostr = null
    if (toProfileRes) {
        toProfile = toProfileRes
    }
    if (fromProfileRes) {
        fromProfile = fromProfileRes
    }
    if (nostrRes) {
        nostr = nostrRes
    }
    return { props: { toAddress, fromAddress, toProfile, fromProfile, nostr } };
}


export default withZkLoginSessionRequired(
    ({session, toAddress, fromAddress, toProfile, fromProfile, nostr}: 
        {session: any, toAddress: string, fromAddress: string, toProfile: any, fromProfile: any, nostr: any}) => {


        const {user} = session
        return (
            <div className="w-screen h-auto">
                <div className="flex justify-between items-center px-2 py-2">
                    <div onClick={() => {}} className="text-sky text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug flex items-center gap-x-2">
                        <div>Direct Message</div>
                        {/* <BookmarkIcon className="w-4 h-4 text-purpple"/> */}
                    </div>
                    <div className="text-sky flex gap-x-2">
                        <MagnifyingGlassIcon className="w-6 h-6"/>
                    </div>
                </div>
                <div className="flex items-center justify-between bg-yellow px-2 py-1">
                    <div className="w-9 h-9 rounded-full border border-white bg-zinc-200"></div>
                    <div className="text-violet-950 text-base font-bold font-['Roboto'] leading-tight">
                        Rusty Russell <span className="text-zinc-500 text-sm font-normal font-default leading-tight">rusty@rusty.ozlabs.org</span>
                    </div>
                    <div className="w-8 h-8 text-violet-950 flex items-center justify-center"><LuChevronRight/></div>  
                </div>
                <div>
                    <ChatMessagesList toAddress={toAddress} fromAddress={fromAddress} toProfile={toProfile} nostr={nostr} fromProfile={fromProfile}/>
                </div>
                <div className="w-screen fixed bottom-2 px-2 bg-white">
                    <MessageInput toAddress={toAddress} fromAddress={fromAddress} toProfile={toProfile} nostr={nostr} 
                    fromProfile={fromProfile} currentAddress={user.wallet}/>
                </div>
            </div>
        )
    }
)