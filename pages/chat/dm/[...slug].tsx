import { ArrowLeftIcon, ArrowUpIcon, BookmarkIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import ChatMessagesList from "components/dm-messages-list"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { LuChevronRight } from "react-icons/lu"

import MessageInput from "components/dm-message-input";
import { getProfileKV } from "client";
import { GetServerSideProps } from "next";
import { getNostrKV } from "client/nostr";
import { useEffect, useState } from "react";
import { getMultisigKV } from "client/multisig";
import { CHAT_MY_ROUTE, CONTACT_IN_SWALL_DETAILS_ROUTE, CONTACT_MY_ROUTE, CONTACT_SWALL_DETAILS_ROUTE } from "const";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    
    let toPubkey = slug[0]
    let toAddress = slug[1]

    let toProfileRes = await getProfileKV(toAddress, toPubkey)
    

    //let toProfileRes = await getProfileKV(toAddress, nostrRes.pub)
   // let fromProfileRes = await getProfileKV(fromAddress, nostrRes.pub)

    let toProfile = null
    // let fromProfile = null
    // let nostr = null
    if (toProfileRes) {
        toProfile = toProfileRes
    }
    // if (fromProfileRes) {
    //     fromProfile = fromProfileRes
    // }
    // let nostr = null
    // let nostrRes = await getNostrKV(toAddress)
    // if (nostrRes) {
    //     nostr = nostrRes
    // }
    return { props: { toAddress, toProfile  } };
}


export default withZkLoginSessionRequired(
    ({session, toAddress, toProfile }: 
        {session: any, toAddress: string, toProfile: any }) => {
        const {user} = session
        const [fromAddress, setFromAddress] = useState<string>('')
        const [nostr, setNostr] = useState<any>(null)
        const [fromProfile, setFromProfile] = useState<any>(null)
        const [loading, setLoading] = useState<boolean>(true)

        useEffect(() => {
            const getData = async () => {
                if (user.wallet) {
                    let fromAddress = await getMultisigKV(user.wallet)
                    if (fromAddress) {
                        setFromAddress(fromAddress)
                    }
                    let nostr = await getNostrKV(fromAddress)
                    if (nostr) {
                        setNostr(nostr)
                    }
                    let fromProfile = await getProfileKV(fromAddress, nostr.pub)
                    if (fromProfile) {
                        setFromProfile(fromProfile)
                    }
                }
            }
            getData()
            setLoading(false)
        }, [user])


        return (
            <div className="w-screen h-auto">
                <div className="flex justify-between items-center px-2 py-2">
                    <div onClick={() => window.location.replace(`${CHAT_MY_ROUTE}`)} className="text-sky text-sm font-bold font-default leading-snug">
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
                <div onClick={() => window.location.replace(`${CONTACT_SWALL_DETAILS_ROUTE}/${toProfile.pubkey}/${toAddress}`)} className="flex items-center justify-between bg-yellow px-2 py-1">
                    <div className="w-9 h-9 rounded-full border border-white bg-zinc-200">
                        <img src={toProfile?.avatar} alt="profile" className="w-full h-full rounded-full" />
                    </div>
                    <div className="text-violet-950 text-base font-bold font-['Roboto'] leading-tight">
                        {toProfile?.full_name} <span className="text-zinc-500 text-sm font-normal font-default leading-tight">{toProfile?.email}</span>
                    </div>
                    <div className="w-8 h-8 text-violet-950 flex items-center justify-center"><LuChevronRight/></div>  
                </div>
                {/* {JSON.stringify(toProfile)} */}
                <ChatMessagesList toAddress={toAddress} fromAddress={fromAddress} toProfile={toProfile} nostr={nostr} fromProfile={fromProfile}/>

                <div className="w-screen fixed bottom-2 px-2 bg-white">
                    <MessageInput toAddress={toAddress} fromAddress={fromAddress} toProfile={toProfile} nostr={nostr} 
                    fromProfile={fromProfile} currentAddress={user.wallet}/>
                </div>
            </div>
        )
    }
)