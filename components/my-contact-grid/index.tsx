import axios from "axios"
import { fetchPost, getProfileKV } from "client";
import Loading from "components/loading";
import { CHANNEL_SUFFIX, CHAT_DM_ROUTE, CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE, CONTACT_MY_DETAILS_ROUTE, CONTACT_SWALL_DETAILS_ROUTE, LICENSE_SUFFIX, 
    MEMBER_SUFFIX, PROFILE_GET_BY_EVENT_ID_API_ROUTE, TOTAL_KV_API_ROUTE } from "const"
import router from "next/router"
import { useEffect, useState } from "react"
import { CiBookmarkMinus, CiChat1 } from "react-icons/ci";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import { IoChatboxEllipsesOutline } from "react-icons/io5";
import { truncate, truncateMiddle } from "utils/truncate"




export default function MyContactGrid( { followingContact, multisigAddress, existingProfile }
    : { followingContact: any, multisigAddress: string, existingProfile: any } ) {

    const [profile, setProfile] = useState<any>(null)
    const [loading, setLoading] = useState<boolean>(false)

    useEffect(() => {
        const getData = async () => { 
            let profileRes = await getProfileKV(followingContact.following_multisig_address, followingContact.following_pubkey)
            if (profileRes) {
                setProfile(profileRes)
            }
        }
        getData()
        setLoading(false)
    }, [])

    if (loading) {
        return <div className="w-full h-20 flex justify-center items-center">
            <Loading />
        </div>
    }

    return (
        <div className="border-b-2 border-gray-200 pb-2">
            <div onClick={() => {window.location.replace(`${CONTACT_SWALL_DETAILS_ROUTE}/${followingContact.following_pubkey}/${followingContact.following_multisig_address}`)}} key={followingContact.id} 
            className="flex justify-between p-2 gap-x-2 my-2w-full">
                <div className="w-12 h-12 rounded-full">
                    <img src={profile?.avatar} alt="profile" className="w-full h-full rounded-full" />
                </div>
                <div className="w-4/5">
                    <div className="flex justify-between">
                        <div className="text-base font-bold font-default">{profile && truncate(profile.full_name, 25)}</div>
                        {/* <div className="">in swall</div> */}
                    </div>
                    <div className="flex justify-between gap-x-4">
                        {/* <div>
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
                        </div> */}
                        {profile && truncate(profile.bio, 30)}
                    </div>
                </div>
            </div>
            <div className="flex justify-end gap-x-2">
                <div onClick={() => {window.location.replace(`${CHAT_DM_ROUTE}/${followingContact.following_pubkey}/${followingContact.following_multisig_address}`)}} className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                    <div className="w-4 h-4 text-sky">
                        <IoChatboxEllipsesOutline />
                    </div>
                    <div className="text-sm text-sky">chat</div>
                </div>
                <div className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                    <div className="w-4 h-4 text-sky">
                        <FaBookmark />
                    </div>
                    <div className="text-sm text-sky">unfollow</div>
                </div>
            </div>
        </div>
    )
}   