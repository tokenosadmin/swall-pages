import { ravenAtom } from "atoms"
import axios from "axios"
import InviteContactDrawer from "components/invite-contact-drawer"
import { CHANNEL_SUFFIX, CONTACT_IN_SWALL_DETAILS_ROUTE, CONTACT_OUT_SWALL_DETAILS_ROUTE, DEFAULT_PICTURE, LICENSE_SUFFIX, 
    MEMBER_SUFFIX, PROFILE_GET_BY_EVENT_ID_API_ROUTE, TOTAL_KV_API_ROUTE } from "const"
import { useAtom } from "jotai"
import router from "next/router"
import { useEffect, useState } from "react"
import { BsBoxArrowUpRight } from "react-icons/bs";
import { truncate, truncateMiddle } from "utils/truncate"




export default function ExploreContactItem( {user, multisigAddress, myProfile}
    : {user: any, multisigAddress: string, myProfile: any} ) {

    const [exploredProfile, setExploredProfile] = useState<any>(null)
    const [inviteSent, setInviteSent] = useState<boolean>(false)
    const [inviteDrawerOpen, setInviteDrawerOpen] = useState<boolean>(false)

    const [raven] = useAtom(ravenAtom)

    useEffect(() => {
        raven?.fetchProfile(user.pubkey).then(profile => {
           // console.log('in explore contact item ' + JSON.stringify(profile))
            setExploredProfile(profile)
        })
        raven?.fetchDirectMessages(user.pubkey, myProfile.pubkey).then(events => {
           // console.log('in explore contact item ' + user.pubkey)
            // console.log(myProfile.pubkey)
           // console.log('in explore contact item ' + myProfile.pubkey)
            if (events.length > 0) {
                setInviteSent(true)
            }
        })
    }, [user])

    const handleSendDirectMessage = async (text: string) => {
        let event =await raven?.sendDirectMessage(exploredProfile.creator, text)
        console.log(event)
        setInviteSent(true)
        setInviteDrawerOpen(false)
    }

    const handleInvite = () => {
        setInviteDrawerOpen(true)
    }

    return (
        <div className="border-b border-gray-100 pb-2">
            <div onClick={() => {
                router.replace(`${CONTACT_OUT_SWALL_DETAILS_ROUTE}/${exploredProfile.pubkey}`)}}  key={exploredProfile?.id} 
                className="group flex justify-between px-2 gap-x-2 my-2">
                {exploredProfile?.picture ? (
                    <div className="w-12 h-12 rounded-full">
                        <img src={exploredProfile.picture} alt="profile" className="w-full h-full rounded-full" />
                    </div>
                ): (
                    <div className="w-12 h-12 rounded-full">
                        <img src={DEFAULT_PICTURE} alt="profile" className="w-full h-full rounded-full" />
                    </div>
                )}
                <div className="w-4/5">
                    {/* <div className="flex justify-between">
                        <div className="text-base font-bold font-default">{exploredProfile && truncateMiddle(exploredProfile.name, 10, '...')}</div>
                        <div className="">not in swall</div>
                    </div> */}
                    <div className="flex justify-between text-sky text-sm">
                        <div className="text-base font-bold font-default">{exploredProfile?.name && truncate(exploredProfile.name, 15)}</div>
                        {inviteSent && <div className="">Inivation sent</div>}
                    </div>
                    <div className="flex">
                        <div className="">{exploredProfile?.about && truncate(exploredProfile?.about, 30)}</div>
                    </div>
                </div>
            </div>
            <div className="flex justify-end gap-x-2">
                {!inviteSent && <div onClick={handleInvite} className="border border-sky rounded-3xl px-2 flex gap-x-2 items-center">
                    {/* <div className="w-4 h-4 text-sky">
                        <BsBoxArrowUpRight />
                    </div> */}
                    <div className="text-sm text-sky">Invite</div>
                </div>}
            </div>
            <InviteContactDrawer 
                isOpen={inviteDrawerOpen} 
                onClose={() => setInviteDrawerOpen(false)} 
                onConfirm={(text) => handleSendDirectMessage(text)} 
            />
        </div>)
}   