import { MinusCircleIcon } from "@heroicons/react/24/outline";
import axios from "axios";
import { fetchPost } from "client";
import { RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE } from "const";
import { Drawer } from "vaul";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";


const CampaignUnListDrawer = ({campaign, campaigngListed, onCampaignListedChange }: 
    {campaign: any, campaigngListed: boolean, onCampaignListedChange: (open: boolean) => void }) => {

    const hanleUnList = async () => {
            let res = await axios.post('/api/campaign/mutateList', {
                campaign_event_id: campaign.event_id,
                status: 'UNLISTED'
            })
            if (res.status === 200) {
                onCampaignListedChange(true)
            } else {
                console.log('Failed to list campaign')
            }
        }

    return (
        <Drawer.Root dismissible={false} open={campaigngListed}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">Unlist Campaign from Marketplace</Drawer.Title>
                {/*<div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to unlist this campaign in the marketplace?</div>*/}
                <div className="text-white text-sm font-normal font-default px-5 mt-2">Remove your campaign from the marketplace, making it no longer visible to the public. This will stop further claims and referrals for this campaign.</div>
                <div className="flex justify-center gap-x-2 mt-20">
                    <ShortPrimaryButton onClick={hanleUnList}>
                        <div className="text-white text-center">Confirm</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={() => onCampaignListedChange(false)}>
                        <div className="text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default CampaignUnListDrawer   