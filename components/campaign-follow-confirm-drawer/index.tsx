import { MinusCircleIcon } from "@heroicons/react/24/outline";
import axios from "axios";
import { fetchPost } from "client";
import { RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE } from "const";
import { Drawer } from "vaul";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";


const CampaignFollowConfirmDrawer = ({campaign, followStatus, followConfirm, onFollowConfirmChange, myAddress, currentAddress}: 
    {campaign: any, followStatus: boolean, followConfirm: boolean, onFollowConfirmChange: (status: boolean) => void, myAddress: string, currentAddress: string }) => {

    const hanleFollow = async () => {
        let res = await axios.post('/api/campaign/follow', {
            campaign_event_id: campaign.event_id,
            follower_address: myAddress,    
            current_address: currentAddress,
            campaign_owner_address: campaign.owner,
            campaign_id: campaign.id,
            campaign_post_id: campaign.campaign_post_id
        })
        if (res.status === 200) {
           // onListedChange(true)
            // console.log('campaign listed')
            window.location.reload()
        } else {
            console.log('Failed to list campaign')
        }
    }

    const hanleUnFollow = async () => {
        let res = await axios.post('/api/campaign/unfollow', {
            campaign_event_id: campaign.event_id,
            follower_address: myAddress,
            current_address: currentAddress,
            campaign_owner_address: campaign.owner,
            campaign_id: campaign.id,
            campaign_post_id: campaign.campaign_post_id
        })
        if (res.status === 200) {
           // onListedChange(false)
            // console.log('campaign unlisted')
            window.location.reload()
        } else {
            console.log('Failed to unlist campaign')
        }
    }

    return (
        <Drawer.Root dismissible={false} open={followConfirm}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[50%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">{followStatus ? ('UnFollow Campaign') : ('Follow Campaign')}</Drawer.Title>
                <div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to {followStatus ? ('unfollow') : ('follow')} this campaign?</div>
                {followStatus && (
                    <div className="text-white text-sm font-normal font-default px-5 mt-2">You will no longer receive notifications or updates about this campaign. You can follow again anytime.</div>
                )}
                {!followStatus && (
                    <div className="text-white text-sm font-normal font-default px-5 mt-2">Keep track of this campaign’s latest updates, rewards, and milestones.</div>
                )}
                <div className="flex justify-around mt-20">
                    {followStatus ? (
                        <ShortPrimaryButton onClick={hanleUnFollow}>
                            <div className=" text-white text-center">Confirm</div>
                        </ShortPrimaryButton>
                    ) : (
                        <ShortPrimaryButton onClick={hanleFollow}>
                            <div className=" text-white text-center">Confirm</div>
                        </ShortPrimaryButton>
                    )}
                    <ShortSecondaryButton onClick={() => onFollowConfirmChange(false)}>
                        <div className=" text-purpple text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default CampaignFollowConfirmDrawer   