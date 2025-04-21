import axios from "axios"
import { useRouter } from "next/router"
import { CHANNEL_SUFFIX, CONTACT_FOLLOW_API_ROUTE, CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE, CONTACT_GET_FOLLOWERS_LIST_API_ROUTE, CONTACT_GET_FOLLOWING_LIST_API_ROUTE, CONTACT_IN_SWALL_DETAILS_ROUTE, CONTACT_SWALL_DETAILS_ROUTE, CONTACT_UNFOLLOW_API_ROUTE, FOLLOW_STATUS, LICENSE_SUFFIX, MEMBER_SUFFIX, PROFILE_GET_BY_EVENT_ID_API_ROUTE, PROFILE_GET_BY_MULTISIG_ADDRESS_API_ROUTE, TOTAL_KV_API_ROUTE } from "const"
import { use, useEffect, useState } from "react"
import { truncate, truncateMiddle } from "utils/truncate"
import { FaBookmark } from "react-icons/fa"
import { fetchPost, getContactByAddressIdentifier, getProfileKV } from "client"
import { FaRegBookmark } from "react-icons/fa"
import { useAtom } from "jotai"
import { ravenAtom } from "atoms"
import ContactFollowDrawer from "components/contact-follow-drawer"
import ContactUnFollowDrawer from "components/contact-unfollow-drawer"
import ContactWithdrawDrawer from "../contact-withdraw-drawer"
import { SWALL_RELAY_URL } from "~/lib/api/move"


export default function ExploreContactInswallItem ({exploredProfile, myAddress, myProfile, user}
    : {exploredProfile: any, myAddress: string, myProfile: any, user: any}) {

    const router = useRouter()
    const [loading, setLoading] = useState<boolean>(false)
    const [following, setFollowing] = useState<any>(null)
    const [followOpen, setFollowOpen] = useState(false)
    const [unfollowOpen, setUnfollowOpen] = useState(false)
    const [raven] = useAtom(ravenAtom)
    const [pending, setPending] = useState<boolean>(false)
    const [withdrawOpen, setWithdrawOpen] = useState<boolean>(false)
    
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
            let tag = ['p', new_followers_list[i].follower_pubkey, SWALL_RELAY_URL, myProfile?.full_name]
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
            status: FOLLOW_STATUS.INACTIVE,
            identifier_status: FOLLOW_STATUS.ACTIVE,
            updated_at: new Date()  
        }
        let contactRes = await fetchPost(`${CONTACT_FOLLOW_API_ROUTE}`, contact)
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
        tags.push(['p', myProfile?.pubkey, SWALL_RELAY_URL, myProfile?.full_name])
        for (let i = 0; i < followers_list.length; i++) {
            let follower_pubkey = followers_list[i]
            console.log('following pubkey', follower_pubkey)
            let tag = ['p', follower_pubkey.follower_pubkey, SWALL_RELAY_URL, myProfile?.full_name]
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
            status: FOLLOW_STATUS.PENDING,
            identifier_status: FOLLOW_STATUS.INACTIVE,
            created_at: new Date(),
            updated_at: new Date()  
        }
        let contactRes = await fetchPost(`${CONTACT_FOLLOW_API_ROUTE}`, contact)
        setPending(true)
        setFollowOpen(false)
    }

    const handleWithdrawClick = async () => {

        let tags = []
        let following_list = await fetchPost(`${CONTACT_GET_FOLLOWING_LIST_API_ROUTE}`, {
            multisigAddress: exploredProfile.multisig_address
        })

        // Filter out current user and create new tags
        for (let i = 0; i < following_list.length; i++) {
            let following_pubkey = following_list[i]
            if (following_pubkey !== exploredProfile.pubkey) {
                let tag = ['p', following_pubkey.following_pubkey , SWALL_RELAY_URL, exploredProfile.full_name]
                tags.push(tag)
            }
        }

        // Create new follow event without current user
        let newEvent = await raven?.follow(tags)

        // Update contact status to inactive
        let contact = {
            following_multisig_address: exploredProfile.multisig_address,
            following_pubkey: exploredProfile.pubkey, 
            follower_pubkey: myProfile?.pubkey,
            follower_multisig_address: myAddress,
            follower_current_address: user.wallet,
            event_id: newEvent?.id,
            status: FOLLOW_STATUS.INACTIVE,
            identifier_status: FOLLOW_STATUS.PENDING,
            updated_at: new Date()
        }
        await fetchPost(`${CONTACT_FOLLOW_API_ROUTE}`, contact)
        setFollowing(false)
    }


    useEffect(() => {
        const getData = async () => { 
            let contact = await getContactByAddressIdentifier(myAddress, exploredProfile.multisig_address, FOLLOW_STATUS.ACTIVE)
            //console.log('contact', contact)
            if (contact) {
                setFollowing(true)
            }
            let pendingContact = await getContactByAddressIdentifier(myAddress, exploredProfile.multisig_address, FOLLOW_STATUS.PENDING)
            if (pendingContact) {
                setPending(true)
            }
        }
        getData()
        setLoading(false)
    }, [])

    const onFollowOpenChange = (status: boolean) => {
        setFollowOpen(status)
    }

    const onUnfollowOpenChange = (status: boolean) => {
        setUnfollowOpen(status)
    }

    const onWithdrawOpenChange = (status: boolean) => {
        setWithdrawOpen(status)
    }

    return (
        // TODO: add click to show 
    <div className="border-b border-gray-100 pb-2">
        <div onClick={() => {router.replace(`${CONTACT_SWALL_DETAILS_ROUTE}/${exploredProfile.multisig_address}`)}} key={exploredProfile.pubkey} 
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
            {!following && !pending &&
            <>
                <div onClick={() => setFollowOpen(true)} className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                    <div className="w-4 h-4 text-sky">
                        <FaRegBookmark />
                    </div>
                    <div className="text-sm text-sky">follow</div>
                </div>
                <ContactFollowDrawer followOpen={followOpen} onFollowOpenChange={onFollowOpenChange} onFollowConfirm={handleFollowClick}/>
            </>}
            {!following && pending &&
            <>
                <div onClick={() => setFollowOpen(true)} className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                    <div className="w-4 h-4 text-sky">
                        <FaRegBookmark />
                    </div>
                    <div className="text-sm text-sky">withdraw</div>
                </div>
                <ContactWithdrawDrawer withdrawOpen={withdrawOpen} onWithdrawOpenChange={onWithdrawOpenChange} onWithdrawConfirm={handleWithdrawClick}/>
            </>}
            {following && 
            <>
                <div onClick={() => setUnfollowOpen(true)} className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                    <div className="w-4 h-4 text-sky">
                        <FaBookmark />
                    </div>
                    <div className="text-sm text-sky">unfollow</div>
                </div>
                <ContactUnFollowDrawer unfollowOpen={unfollowOpen} onUnfollowChange={onUnfollowOpenChange} onUnfollowConfirm={handleUnFollowClick}/>
            </>}
        </div>
    </div>
    )
}