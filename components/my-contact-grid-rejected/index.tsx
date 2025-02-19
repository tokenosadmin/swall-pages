import { ravenAtom } from "atoms";
import axios from "axios"
import { fetchPost, getProfileKV } from "client";
import { getNostrKV } from "client/nostr";
import Loading from "components/loading";
import { CONTACT_GET_FOLLOWERS_LIST_API_ROUTE, CONTACT_SWALL_DETAILS_ROUTE, 
    CONTACT_UNFOLLOW_API_ROUTE, FOLLOW_STATUS } from "const"
import { useAtom } from "jotai";
import router from "next/router"
import { useEffect, useState } from "react"
import { BsPersonX } from "react-icons/bs";
import { BsPersonPlus } from "react-icons/bs";
import { truncate } from "utils/truncate"
import ContactAcceptDrawer from "../contact-accept-drawer";
import ContactRejectDrawer from "../contact-reject-drawer";
import ContactRemoveDrawer from "../contact-remove-drawer";




export default function MyContactGridRejected ( { rejectedContact, myAddress, myProfile, user }
    : { rejectedContact: any, myAddress: string, myProfile: any, user: any } ) {

    const [followingProfile, setFollowingProfile] = useState<any>(null)
    const [loading, setLoading] = useState<boolean>(false)
    const [nostr, setNostr] = useState<any>(null)
    const [following, setFollowing] = useState<boolean>(false)
    const [raven] = useAtom(ravenAtom)
    const [acceptOpen, setAcceptOpen] = useState<boolean>(false)
    const [removeOpen, setRemoveOpen] = useState<boolean>(false)

    useEffect(() => {
        const getData = async () => { 
            //console.log('following contact', followingContact)
            //console.log('existing profile', myProfile)
            let profileRes = await getProfileKV(rejectedContact.following_multisig_address)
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

    const handleAccept = async () => {
        console.log('in handle unfollow click')
        // get follower list
        let followers_list = await fetchPost(`${CONTACT_GET_FOLLOWERS_LIST_API_ROUTE}`, {
            multisigAddress: rejectedContact.following_multisig_address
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
            following_multisig_address: rejectedContact.following_multisig_address,
            following_pubkey: rejectedContact.following_pubkey,
            follower_pubkey: myProfile?.pubkey,
            follower_multisig_address: myAddress,
            follower_current_address: user.wallet,
            event_id: event?.id,
            status: FOLLOW_STATUS.ACTIVE,
            updated_at: new Date()  
        }
        let contactRes = await fetchPost(`${CONTACT_UNFOLLOW_API_ROUTE}`, contact)
        console.log(contactRes)
        window.location.reload()
    }

    const handleRemove = async () => {
        console.log('in handle remove click')
        let contact = {
            following_multisig_address: rejectedContact.following_multisig_address,
            following_pubkey: rejectedContact.following_pubkey,
            follower_pubkey: myProfile?.pubkey,
            follower_multisig_address: myAddress,
            follower_current_address: user.wallet,
            event_id: rejectedContact.event_id,
            status: FOLLOW_STATUS.INACTIVE,
            updated_at: new Date()  
        }
        let contactRes = await fetchPost(`${CONTACT_UNFOLLOW_API_ROUTE}`, contact)
        console.log(contactRes)
        window.location.reload()
    }

    const handleAcceptOpen = () => {
        setAcceptOpen(true)
    }

    const handleRemoveOpen = () => {
        setRemoveOpen(true)
    }

    if (loading) {
        return <Loading text="Loading profile..." />
    }

    return (
        <div className="border-b-2 border-gray-200 pb-2">
            <div onClick={() => {window.location.replace(`${CONTACT_SWALL_DETAILS_ROUTE}/${rejectedContact.following_multisig_address}`)}} key={rejectedContact.id} 
            className="flex justify-between p-2 gap-x-2 my-2w-full">
                <div className="w-12 h-12 rounded-full">
                    <img src={followingProfile?.avatar} alt="profile" className="w-full h-full rounded-full" />
                </div>
                <div className="w-4/5">
                    <div className="flex justify-between">
                        <div className="text-base font-bold font-default">{followingProfile && followingProfile.full_name && truncate(followingProfile.full_name, 25)}</div>
                    </div>
                    <div className="flex justify-between gap-x-4">
                        {followingProfile && followingProfile.bio && truncate(followingProfile.bio, 30)}
                    </div>
                </div>
            </div>
            <div className="flex justify-end gap-x-2">
                <div onClick={() => setAcceptOpen(true)} className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                    <div className="text-sm text-sky">Accept</div>
                    <div className="w-4 h-4 text-sky">
                        <BsPersonPlus />
                    </div>
                </div>
                <ContactAcceptDrawer acceptOpen={acceptOpen} onAcceptOpenChange={handleAcceptOpen} 
                onAcceptConfirm={handleAccept} />
                <div onClick={() => setRemoveOpen(true)} className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                    <div className="text-sm text-sky">Reject</div>
                    <div className="w-4 h-4 text-sky">
                        <BsPersonX />
                    </div>
                </div>
                <ContactRemoveDrawer removeOpen={removeOpen} onRemoveOpenChange={handleRemoveOpen} 
                onRemoveConfirm={handleRemove} />
            </div>
        </div>
    )
}   