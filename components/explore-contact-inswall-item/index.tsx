import axios from "axios"
import { useRouter } from "next/router"
import { CHANNEL_SUFFIX, CONTACT_FOLLOW_API_ROUTE, CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE, CONTACT_GET_FOLLOWERS_LIST_API_ROUTE, CONTACT_IN_SWALL_DETAILS_ROUTE, CONTACT_SWALL_DETAILS_ROUTE, CONTACT_UNFOLLOW_API_ROUTE, LICENSE_SUFFIX, MEMBER_SUFFIX, PROFILE_GET_BY_EVENT_ID_API_ROUTE, PROFILE_GET_BY_MULTISIG_ADDRESS_API_ROUTE, TOTAL_KV_API_ROUTE } from "const"
import { useEffect, useState } from "react"
import { truncate, truncateMiddle } from "utils/truncate"
import { FaBookmark } from "react-icons/fa"
import { fetchPost, getContactByAddressIdentifier, getProfileKV } from "client"
import { FaRegBookmark } from "react-icons/fa"
import { useAtom } from "jotai"
import { ravenAtom } from "atoms"
import { getNostrKV } from "client/nostr"


export default function ExploreContactInswallItem ({exploredProfile, myAddress, myProfile, user}
    : {exploredProfile: any, myAddress: string, myProfile: any, user: any}) {

    const router = useRouter()
    const [profile, setProfile] = useState<any>(null)
    const [loading, setLoading] = useState<boolean>(false)
    const [following, setFollowing] = useState<any>(null)
    //const [nostr, setNostr] = useState<any>(null)
   // const [followerProfile, setFollowerProfile] = useState<any>(null)
    const [raven] = useAtom(ravenAtom)

    // TODO: add unfollow
    const handleUnFollowClick = async () => {
        console.log('in handle unfollow click')
        // get follower list
        let followers_list = await fetchPost(`${CONTACT_GET_FOLLOWERS_LIST_API_ROUTE}`, {
            multisigAddress: exploredProfile.multisig_address
        })

        //console.log(followers_list)
        let new_followers_list = followers_list.filter((item: any) => item.follower_pubkey !== myProfile?.pubkey)
        //console.log('new followers list', new_followers_list)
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
            following_multisig_address: exploredProfile.multisig_address,
            following_pubkey: exploredProfile.pubkey,
            follower_pubkey: myProfile?.pubkey,
            follower_multisig_address: myAddress,
            follower_current_address: user.wallet,
            event_id: event?.id,
            status: 'INACTIVE',
            updated_at: new Date()  
        }
        let contactRes = await fetchPost(`${CONTACT_UNFOLLOW_API_ROUTE}`, contact)
        //console.log(contactRes)
        setFollowing(false)
    }

    // TODO: add follow
    const handleFollowClick = async () => {
        console.log('in handle follow ' + myProfile)
        let tags = []
        // get follower list
        let followers_list = await fetchPost(`${CONTACT_GET_FOLLOWERS_LIST_API_ROUTE}`, {
            multisigAddress: exploredProfile.multisig_address
        })
        //console.log('followers list', followers_list)
        tags.push(['p', myProfile?.pubkey, 'wss://balancer.swall.xyz', myProfile?.full_name])
        for (let i = 0; i < followers_list.length; i++) {
            let follower_pubkey = followers_list[i]
            console.log('following pubkey', follower_pubkey)
            let tag = ['p', follower_pubkey.follower_pubkey, 'wss://balancer.swall.xyz', myProfile?.full_name]
            tags.push(tag)
            
        }
        //console.log(tags)
        // create follow event
        let event = await raven?.follow(tags)

        // insert into contact table
        let contact = {
            following_multisig_address: exploredProfile.multisig_address,
            following_pubkey: exploredProfile.pubkey,
            follower_pubkey: myProfile?.pubkey,
            follower_multisig_address: myAddress,
            follower_current_address: user.wallet,
            event_id: event?.id,
            status: 'ACTIVE',
            created_at: new Date(),
            updated_at: new Date()  
        }
        let contactRes = await fetchPost(`${CONTACT_FOLLOW_API_ROUTE}`, contact)
        setFollowing(true)
    }


    useEffect(() => {
        const getData = async () => { 
            //console.log('explore profile', exploredProfile)
            // let profileRes = await getProfileKV(exploredProfile.multisig_address, exploredProfile.pubkey)
            // //console.log(profileRes)
            // if (profileRes) {
            //     setProfile(profileRes)
            // }
            // let followingRes = await fetchPost(`${CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE}`, {
            //     follower_multisig_address: multisigAddress,
            //     following_multisig_address: exploredProfile.multisig_address
            // })
            // //console.log(followingRes)
            // if (followingRes) {
            //     setFollowing(followingRes)
            // }
            //console.log('explore profile', exploredProfile)
            //let nostr = await getNostrKV(myAddress)
            //console.log('nostr', nostr)
            // if (nostr) {
            //     setNostr(nostr)
            // }
            // let myProfile = await getProfileKV(myAddress, nostr.pub)
            // if (myProfile) {
            //     setFollowerProfile(myProfile)
            // }
            let contact = await getContactByAddressIdentifier(myAddress, exploredProfile.multisig_address)
            //console.log('contact', contact)
            if (contact) {
                setFollowing(true)
            }
        }
        getData()
        setLoading(false)
    }, [])

    return (
        // <div onClick={() => {
        //     router.replace(`${CONTACT_IN_SWALL_DETAILS_ROUTE}/${exploredProfile.multisig_address}`)}} key={exploredProfile.pubkey} 
        //     className="group flex justify-between p-2 gap-x-2 my-2 border-b border-gray-200 w-full">
        //     <div className="w-12 h-12 rounded-full group-hover:bg-zinc-500">
        //         <img src={exploredProfile.avatar} alt="profile" className="w-full h-full rounded-full" />
        //     </div>
        //     <div className="w-4/5">
        //         <div className="flex justify-between">
        //             <div className="text-base font-bold font-default">{truncateMiddle(exploredProfile.full_name, 16, '...')}</div>
        //             <div className="">in swall</div>
        //         </div>
        //         <div className="flex justify-between gap-x-4">
        //             <div>
        //                 <span className="font-bold text-xs text-purpple font-default pr-1">{channelTotal}</span>
        //                 <span className="font-normal text-xs text-purpple font-default">channels</span>
        //             </div>
        //             <div>
        //                 <span className="font-bold text-xs text-purpple font-default pr-1">{memberTotal}</span>
        //                 <span className="font-normal text-xs text-purpple font-default">members</span>
        //             </div>
        //             <div>
        //                 <span className="font-bold text-xs text-purpple font-default pr-1">{licenseTotal}</span>
        //                 <span className="font-normal text-xs text-purpple font-default">licenses</span>
        //             </div>
        //         </div>
        //     </div>
        // </div>
        // TODO: add click to show 
    <div className="border-b border-gray-100 pb-2">
        <div onClick={() => {router.replace(`${CONTACT_SWALL_DETAILS_ROUTE}/${exploredProfile.pubkey}/${exploredProfile.multisig_address}`)}} key={exploredProfile.pubkey} 
        className="flex justify-between p-2 gap-x-2 my-2w-full">
            <div className="w-12 h-12 rounded-full">
                <img src={exploredProfile?.avatar} alt="profile" className="w-full h-full rounded-full" />
            </div>
            <div className="w-4/5">
                <div className="flex justify-between">
                    <div className="text-base font-bold font-default">{exploredProfile?.full_name && truncate(exploredProfile.full_name, 25)}</div>
                    {/* <div className="">in swall</div> */}
                </div>
                <div className="flex justify-between gap-x-4">
                    {exploredProfile?.bio && truncate(exploredProfile.bio, 30)}
                </div>
            </div>
        </div>
        <div className="flex justify-end gap-x-2">
            {/* <div onClick={() => {window.location.replace(`${CHAT_DM_ROUTE}/${followingContact.following_pubkey}/${followingContact.following_multisig_address}`)}} className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                <div className="w-4 h-4 text-sky">
                    <IoChatboxEllipsesOutline />
                </div>
                <div className="text-sm text-sky">chat</div>
            </div> */}
            {!following && <div onClick={handleFollowClick} className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                <div className="w-4 h-4 text-sky">
                    <FaRegBookmark />
                </div>
                <div className="text-sm text-sky">follow</div>
            </div>}
            {following && <div onClick={handleUnFollowClick} className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                <div className="w-4 h-4 text-sky">
                    <FaBookmark />
                </div>
                <div className="text-sm text-sky">unfollow</div>
            </div>}
        </div>
    </div>
    )
}