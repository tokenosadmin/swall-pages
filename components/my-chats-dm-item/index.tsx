import axios from "axios"
import { CHANNEL_SUFFIX, CHAT_DM_ROUTE, CONTACT_IN_SWALL_DETAILS_ROUTE, CONTACT_OUT_SWALL_DETAILS_ROUTE, DEFAULT_PICTURE, LICENSE_SUFFIX, 
    MEMBER_SUFFIX, PROFILE_GET_BY_EVENT_ID_API_ROUTE, TOTAL_KV_API_ROUTE } from "const"
import router from "next/router"
import { useEffect, useState } from "react"
import { truncate, truncateMiddle } from "utils/truncate"
import { LuChevronRight } from "react-icons/lu";




export default function MyChatsDMItem( {exploredProfile, multisigAddress}: {exploredProfile: any, multisigAddress: string } ) {

    const [profile, setProfile] = useState<any>(null)
    const [memberTotal, setMemberTotal] = useState<any>(null)
    const [licenseTotal, setLicenseTotal] = useState<any>(null)
    const [channelTotal, setChannelTotal] = useState<any>(null)

    useEffect(() => {
        // axios.post(`${PROFILE_GET_BY_EVENT_ID_API_ROUTE}`, {
        //         event_id: exploredProfile.id
        //     }).then((res: any) => {
        //         let profile = res.data
        //         if (profile) {
        //             setProfile(profile)
        //             axios.post(`${TOTAL_KV_API_ROUTE}`, {
        //                 matchkey: `${profile.multisig_address}:*:${MEMBER_SUFFIX}`
        //             }).then((res: any) => {
        //                 setMemberTotal(res.data)
        //             })
                
        //         axios.post(`${TOTAL_KV_API_ROUTE}`, {
        //             matchkey: `${profile.multisig_address}:*:${LICENSE_SUFFIX}`
        //             }).then((res: any) => {
        //                 setLicenseTotal(res.data)
        //             })
                
        //         axios.post(`${TOTAL_KV_API_ROUTE}`, {
        //             matchkey: `${profile.multisig_address}:*:${CHANNEL_SUFFIX}`
        //             }).then((res: any) => {
        //                 setChannelTotal(res.data)
        //             })
        //         }
        //     })
    }, [exploredProfile])

    return (
        <div onClick={() => window.location.replace(`${CHAT_DM_ROUTE}/${multisigAddress}?multisigAddress=${multisigAddress}`)} className="flex justify-between items-center border-b border-zinc-200 py-2">
            <div className="flex items-center w-full gap-x-2">
                <div className="w-14 h-14 rounded-full bg-zinc-200"></div>
                <div className="flex flex-col">
                    <div className="text-zinc-500 text-xs font-normal font-default">12:00 01/08/2024</div>
                    <div className="text-violet-900 text-base font-bold font-default">RWSwallet88</div>
                    <div className="text-sm font-normal font-default break-words">
                        {truncate("lorem ipsum dolor sit amet, fdsffsdfdf dfcons ectdsfdsfdfdsfdsdsetur...", 40)}</div>
                </div>
            </div>
            <div className="w-8 h-8 text-zinc-500"><LuChevronRight /></div>
        </div>
    )
}   