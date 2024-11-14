import axios from "axios"
import { useRouter } from "next/router"
import { CHANNEL_SUFFIX, CONTACT_IN_SWALL_DETAILS_ROUTE, LICENSE_SUFFIX, MEMBER_SUFFIX, PROFILE_GET_BY_EVENT_ID_API_ROUTE, PROFILE_GET_BY_MULTISIG_ADDRESS_API_ROUTE, TOTAL_KV_API_ROUTE } from "const"
import { useEffect, useState } from "react"
import { truncateMiddle } from "utils/truncate"


export default function ExploreContactInswallItem ({exploredProfile, multisigAddress}: {exploredProfile: any, multisigAddress: string}) {

    const router = useRouter()
    //const [profile, setProfile] = useState<any>(null)
    const [memberTotal, setMemberTotal] = useState<any>(0)
    const [licenseTotal, setLicenseTotal] = useState<any>(0)
    const [channelTotal, setChannelTotal] = useState<any>(0)


    useEffect(() => {
        // axios.post(`${PROFILE_GET_BY_MULTISIG_ADDRESS_API_ROUTE}`, {
        //         multisigAddress: multisigAddress
        //     }).then((res: any) => {
        //         let profile = res.data
        //         if (profile) {
        //             setProfile(profile)
        //         }
        //     })
        axios.post(`${TOTAL_KV_API_ROUTE}`, {
                matchkey: `${multisigAddress}:*:${MEMBER_SUFFIX}`
            }).then((res: any) => {
                setMemberTotal(res.data)
            })
        axios.post(`${TOTAL_KV_API_ROUTE}`, {
                matchkey: `${multisigAddress}:*:${LICENSE_SUFFIX}`
            }).then((res: any) => {
                setLicenseTotal(res.data)
            })
        axios.post(`${TOTAL_KV_API_ROUTE}`, {
            matchkey: `${multisigAddress}:*:${CHANNEL_SUFFIX}`
            }).then((res: any) => {
                setChannelTotal(res.data)
            })
            
    }, [exploredProfile])

    return (
        <div onClick={() => {
            router.replace(`${CONTACT_IN_SWALL_DETAILS_ROUTE}/${exploredProfile.multisig_address}`)}} key={exploredProfile.pubkey} 
            className="group flex justify-between p-2 gap-x-2 my-2 border-b border-gray-200 w-full">
            <div className="w-12 h-12 rounded-full group-hover:bg-zinc-500">
                <img src={exploredProfile.avatar} alt="profile" className="w-full h-full rounded-full" />
            </div>
            <div className="w-4/5">
                <div className="flex justify-between">
                    <div className="text-base font-bold font-default">{truncateMiddle(exploredProfile.full_name, 16, '...')}</div>
                    <div className="">in swall</div>
                </div>
                <div className="flex justify-between gap-x-4">
                    <div>
                        <span className="font-bold text-xs text-purpple font-default pr-1">{channelTotal}</span>
                        <span className="font-normal text-xs text-purpple font-default">channels</span>
                    </div>
                    <div>
                        <span className="font-bold text-xs text-purpple font-default pr-1">{memberTotal}</span>
                        <span className="font-normal text-xs text-purpple font-default">members</span>
                    </div>
                    <div>
                        <span className="font-bold text-xs text-purpple font-default pr-1">{licenseTotal}</span>
                        <span className="font-normal text-xs text-purpple font-default">licenses</span>
                    </div>
                </div>
            </div>
        </div>
    )
}