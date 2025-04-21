import { ravenAtom } from "atoms";
import { fetchPost, getProfileKV } from "client";
import Loading from "components/loading";
import { CHAT_DM_ROUTE, CONTACT_FOLLOW_API_ROUTE, CONTACT_GET_FOLLOWERS_LIST_API_ROUTE, 
    CONTACT_SWALL_DETAILS_ROUTE, CONTACT_UNFOLLOW_API_ROUTE, 
    FOLLOW_STATUS } from "const"
import { useAtom } from "jotai";
import { useEffect, useState } from "react"
import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import { IoChatboxEllipsesOutline } from "react-icons/io5";
import { truncate, truncateMiddle } from "utils/truncate"
import UnfollowDrawer from "../unfollow-drawer";
import { SWALL_RELAY_URL } from "~/lib/api/move";




export default function MyContactGridActive( { followingContact, myAddress, myProfile, user }
    : { followingContact: any, myAddress: string, myProfile: any, user: any } ) {

    const [followingProfile, setFollowingProfile] = useState<any>(null)
    const [loading, setLoading] = useState<boolean>(false)
    const [raven] = useAtom(ravenAtom)
    const [unfollowOpen, setUnfollowOpen] = useState<boolean>(false)
    useEffect(() => {
        const getData = async () => { 
            //console.log('following contact', followingContact)
            //console.log('existing profile', myProfile)
            let profileRes = await getProfileKV(followingContact.following_multisig_address)
            if (profileRes) {
                setFollowingProfile(profileRes)
            }
        }
        getData()
        setLoading(false)
    }, [])

    const handleUnfollowOpenChange = (open: boolean) => {
        setUnfollowOpen(open)
    }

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
            let tag = ['p', new_followers_list[i].follower_pubkey, SWALL_RELAY_URL, myProfile?.full_name]
            tags.push(tag)
        }
        // create follow event
        let event = await raven?.follow(tags)
        //console.log(event)

        // insert into contact table
        let contact = {
            following_multisig_address: followingContact.following_multisig_address,
            following_pubkey: followingContact.following_pubkey,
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
        window.location.reload()
    }

    if (loading) {
        return <Loading text="Loading profile..." />
    }

    return (
        <div className="border-b-2 border-gray-200 pb-2">
            <div onClick={() => {window.location.replace(`${CONTACT_SWALL_DETAILS_ROUTE}/${followingContact.following_multisig_address}`)}} key={followingContact.id} 
                className="flex justify-between p-2 gap-x-2 my-2w-full group hover:bg-zinc-100 hover:cursor-pointer">
                <div className="w-12 h-12 rounded-full">
                    <img src={followingProfile?.avatar} alt="profile" className="w-full h-full rounded-full" />
                </div>
                <div className="w-4/5">
                    <div className="flex justify-between">
                        <div className="text-base font-bold font-default">{followingProfile && followingProfile.full_name && truncate(followingProfile.full_name, 25)}</div>
                        {/* <div className="">in swall</div> */}
                    </div>
                    <div className="flex justify-between gap-x-4">
                        {followingProfile && followingProfile.bio && truncate(followingProfile.bio, 30)}
                    </div>
                </div>
            </div>
            <div className="flex justify-end gap-x-2">
                <div onClick={() => {window.location.replace(`${CHAT_DM_ROUTE}/${followingContact.following_multisig_address}/${myProfile?.multisig_address}`)}} className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                    <div className="w-4 h-4 text-sky">
                        <IoChatboxEllipsesOutline />
                    </div>
                    <div className="text-sm text-sky">chat</div>
                </div>
                <div onClick={() => setUnfollowOpen(true)} className="border border-sky rounded-3xl px-2 py-1 flex gap-x-2 items-center">
                    <div className="w-4 h-4 text-sky">
                        <FaBookmark />
                    </div>
                    <div className="text-sm text-sky">unfollow</div>
                </div>
                <UnfollowDrawer unfollowOpen={unfollowOpen} onUnfollowOpenChange={handleUnfollowOpenChange} onUnfollowConfirm={handleUnFollowClick} />
            </div>
        </div>
    )
}   