import axios from "axios"
import { fetchPost, getProfileKV } from "client";
import { CHANNEL_SUFFIX, CHAT_DM_ROUTE, CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE, CONTACT_MY_DETAILS_ROUTE, LICENSE_SUFFIX, 
    MEMBER_SUFFIX, PROFILE_GET_BY_EVENT_ID_API_ROUTE, TOTAL_KV_API_ROUTE } from "const"
import router from "next/router"
import { useEffect, useState } from "react"
import { CiBookmarkMinus, CiChat1 } from "react-icons/ci";
import { truncateMiddle } from "utils/truncate"




export default function MyContactGrid( { followingContact, multisigAddress, existingProfile }
    : { followingContact: any, multisigAddress: string, existingProfile: any } ) {

    const [profile, setProfile] = useState<any>(null)
    const [memberTotal, setMemberTotal] = useState<any>(0)
    const [licenseTotal, setLicenseTotal] = useState<any>(0)
    const [channelTotal, setChannelTotal] = useState<any>(0)
    const [loading, setLoading] = useState<boolean>(false)

    useEffect(() => {
        const getData = async () => { 
            let profileRes = await getProfileKV(followingContact.following_multisig_address, followingContact.following_pubkey)
            if (profileRes) {
                setProfile(profileRes)
            }
            let memberRes = await fetchPost(`${TOTAL_KV_API_ROUTE}`, {
                matchkey: `${profileRes.multisig_address}:*:${MEMBER_SUFFIX}`
            })
            console.log(memberRes)
            if (memberRes) {
                setMemberTotal(memberRes)
            }
            let licenseRes = await fetchPost(`${TOTAL_KV_API_ROUTE}`, {
                matchkey: `${profileRes.multisig_address}:*:${LICENSE_SUFFIX}`
            })
            console.log(licenseRes)
            if (licenseRes) {
                setLicenseTotal(licenseRes)
            }
            let channelRes = await fetchPost(`${TOTAL_KV_API_ROUTE}`, {
                matchkey: `${profileRes.multisig_address}:*:${CHANNEL_SUFFIX}`
            })
            //console.log(channelRes)
            if (channelRes) {
                setChannelTotal(channelRes)
            }
        }
        getData()
        setLoading(false)
    //     axios.post(`${CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE}`, {
    //             follower_multisig_address: multisigAddress,
    //             following_multisig_address: followingContact.following_multisig_address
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
    }, [])


    return (
        <div>
            <div onClick={() => {router.replace(`${CONTACT_MY_DETAILS_ROUTE}/${followingContact.following_multisig_address}`)}} key={followingContact.id} className="flex justify-between p-2 gap-x-2 my-2 border-b border-gray-200 w-full">
                <div className="w-12 h-12 rounded-full">
                    <img src={profile?.avatar} alt="profile" className="w-full h-full rounded-full" />
                </div>
                <div className="w-4/5">
                    <div className="flex justify-between">
                        <div className="text-base font-bold font-default">{profile && truncateMiddle(profile.full_name, 16, '...')}</div>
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
            <div className="flex justify-end">
                <div onClick={() => {window.location.replace(`${CHAT_DM_ROUTE}/${followingContact.following_pubkey}/${followingContact.following_multisig_address}`)}} className="border border-sky-500 rounded-3xl px-2 py-1 flex gap-x-2">
                    <div className="w-4 h-4 text-sky">
                        <CiChat1 />
                    </div>
                    <div className="text-sm text-sky">chat</div>
                </div>
                <div className="border border-sky-500 rounded-3xl px-2 py-1 flex gap-x-2">
                    <div className="w-4 h-4 text-sky">
                        <CiBookmarkMinus />
                    </div>
                    <div className="text-sm text-sky">unfollow</div>
                </div>
            </div>
        </div>
    )
}   