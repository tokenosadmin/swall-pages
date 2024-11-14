import axios from "axios"
import { CHANNEL_SUFFIX, CONTACT_IN_SWALL_DETAILS_ROUTE, CONTACT_OUT_SWALL_DETAILS_ROUTE, DEFAULT_PICTURE, LICENSE_SUFFIX, 
    MEMBER_SUFFIX, PROFILE_GET_BY_EVENT_ID_API_ROUTE, TOTAL_KV_API_ROUTE } from "const"
import router from "next/router"
import { useEffect, useState } from "react"
import { truncateMiddle } from "utils/truncate"




export default function ExploreContactItem( {exploredProfile, multisigAddress, myProfile}
    : {exploredProfile: any, multisigAddress: string, myProfile: any} ) {

    const [profile, setProfile] = useState<any>(null)
    const [memberTotal, setMemberTotal] = useState<any>(null)
    const [licenseTotal, setLicenseTotal] = useState<any>(null)
    const [channelTotal, setChannelTotal] = useState<any>(null)

    // useEffect(() => {
    //     axios.post(`${PROFILE_GET_BY_EVENT_ID_API_ROUTE}`, {
    //             event_id: exploredProfile.id
    //         }).then((res: any) => {
    //             let profile = res.data
    //             if (profile) {
    //                 setProfile(profile)
    //                 axios.post(`${TOTAL_KV_API_ROUTE}`, {
    //                     matchkey: `${profile.multisig_address}:*:${MEMBER_SUFFIX}`
    //                 }).then((res: any) => {
    //                     setMemberTotal(res.data)
    //                 })
                
    //             axios.post(`${TOTAL_KV_API_ROUTE}`, {
    //                 matchkey: `${profile.multisig_address}:*:${LICENSE_SUFFIX}`
    //                 }).then((res: any) => {
    //                     setLicenseTotal(res.data)
    //                 })
                
    //             axios.post(`${TOTAL_KV_API_ROUTE}`, {
    //                 matchkey: `${profile.multisig_address}:*:${CHANNEL_SUFFIX}`
    //                 }).then((res: any) => {
    //                     setChannelTotal(res.data)
    //                 })
    //             }
    //         })
    // }, [exploredProfile])

    return (
    <div>
        {/* {profile ? (
            <div onClick={() => {
                router.replace(`${CONTACT_IN_SWALL_DETAILS_ROUTE}`)}} key={exploredProfile.pubkey} className="flex justify-between p-2 gap-x-2 my-2 border-b border-gray-200 w-full">
                <div className="w-12 h-12 rounded-full">
                    <img src={profile.avatar} alt="profile" className="w-full h-full rounded-full" />
                </div>
                <div className="w-4/5">
                    <div className="flex justify-between">
                        <div className="text-base font-bold font-default">{truncateMiddle(profile.full_name, 16, '...')}</div>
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
        ): ( */}
            <div onClick={() => {
                router.replace(`${CONTACT_OUT_SWALL_DETAILS_ROUTE}/${exploredProfile.pubkey}`)}}  key={exploredProfile.id} className="flex justify-between p-2 gap-x-2 my-2 border-b border-gray-200 w-full">
                {exploredProfile.picture ? (
                    <div className="w-12 h-12 rounded-full">
                        <img src={exploredProfile.picture} alt="profile" className="w-full h-full rounded-full" />
                    </div>
                ): (
                    <div className="w-12 h-12 rounded-full">
                        <img src={DEFAULT_PICTURE} alt="profile" className="w-full h-full rounded-full" />
                    </div>
                )}
                <div className="w-4/5">
                    <div className="flex justify-between">
                        <div className="text-base font-bold font-default">{truncateMiddle(exploredProfile.name, 10, '...')}</div>
                        <div className="">not in swall</div>
                    </div>
                    <div className="flex">
                        <div className="">{truncateMiddle(exploredProfile.about, 20, '...')}</div>
                    </div>
                </div>
            </div>
            {/* )} */}
    </div>)
}   