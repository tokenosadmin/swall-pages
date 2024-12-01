import { ravenAtom } from "atoms";
import axios from "axios"
import { fetchPost, getProfileKV } from "client";
import { getNostrKV } from "client/nostr";
import Loading from "components/loading";
import { CHANNEL_SUFFIX, CHAT_DM_ROUTE, CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE, CONTACT_GET_FOLLOWERS_LIST_API_ROUTE, CONTACT_MY_DETAILS_ROUTE, CONTACT_SWALL_DETAILS_ROUTE, CONTACT_UNFOLLOW_API_ROUTE, LICENSE_SUFFIX, 
    MEMBER_SUFFIX, PROFILE_GET_BY_EVENT_ID_API_ROUTE, TOTAL_KV_API_ROUTE } from "const"
import { useAtom } from "jotai";
import router from "next/router"
import { useEffect, useState } from "react"
import { CiBookmarkMinus, CiChat1 } from "react-icons/ci";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import { IoChatboxEllipsesOutline } from "react-icons/io5";
import { truncate, truncateMiddle } from "utils/truncate"




export default function MyContactGrid( { followingContact, myAddress, myProfile, user }
    : { followingContact: any, myAddress: string, myProfile: any, user: any } ) {

    const [followingProfile, setFollowingProfile] = useState<any>(null)
    const [loading, setLoading] = useState<boolean>(false)
    const [nostr, setNostr] = useState<any>(null)
    const [following, setFollowing] = useState<boolean>(false)
   // const [followerProfile, setFollowerProfile] = useState<any>(null)
    const [raven] = useAtom(ravenAtom)

    useEffect(() => {
        const getData = async () => { 
            //console.log('following contact', followingContact)
            //console.log('existing profile', myProfile)
            let profileRes = await getProfileKV(followingContact.following_multisig_address, followingContact.following_pubkey)
            if (profileRes) {
                setFollowingProfile(profileRes)
            }
            let nostr = await getNostrKV(myAddress)
            //console.log('nostr', nostr)
            if (nostr) {
                setNostr(nostr)
            }
            // let myProfile = await getProfileKV(multisigAddress, nostr.pub)
            // if (myProfile) {
            //     setFollowerProfile(myProfile)
            // }
        }
        getData()
        setLoading(false)
    }, [])

    const handleUnFollowClick = async () => {
        console.log('in handle unfollow click')
        // get follower list
        let followers_list = await fetchPost(`${CONTACT_GET_FOLLOWERS_LIST_API_ROUTE}`, {
            multisigAddress: followingContact.following_multisig_address
        })

       // console.log(followers_list)
        let new_followers_list = followers_list.filter((item: any) => item.follower_pubkey !== myProfile?.pubkey)
       // console.log('new followers list', new_followers_list)
        let tags = []
        for (let i = 0; i < new_followers_list.length; i++) {
            let tag = ['p', new_followers_list[i].follower_pubkey, 'wss://balancer.swall.xyz', myProfile?.full_name]
            tags.push(tag)
        }
        // create follow event
        let event = await raven?.follow(tags)
        //console.log(event)

        // insert into contact table
        let contact = {
            following_multisig_address: followingContact.following_multisig_address,
            following_pubkey: followingContact.following_pubkey,
            follower_pubkey: nostr.pub,
            follower_multisig_address: myAddress,
            follower_current_address: user.wallet,
            event_id: event?.id,
            status: 'INACTIVE',
            updated_at: new Date()  
        }
        let contactRes = await fetchPost(`${CONTACT_UNFOLLOW_API_ROUTE}`, contact)
        console.log(contactRes)
        window.location.reload()
    }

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
                    <img src={followingProfile?.avatar} alt="profile" className="w-full h-full rounded-full" />
                </div>
                <div className="w-4/5">
                    <div className="flex justify-between">
                        <div className="text-base font-bold font-default">{followingProfile && followingProfile.full_name && truncate(followingProfile.full_name, 25)}</div>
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
                        {followingProfile && followingProfile.bio && truncate(followingProfile.bio, 30)}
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
                <div onClick={handleUnFollowClick} className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                    <div className="w-4 h-4 text-sky">
                        <FaBookmark />
                    </div>
                    <div className="text-sm text-sky">unfollow</div>
                </div>
            </div>
        </div>
    )
}   