import { MinusCircleIcon } from "@heroicons/react/24/outline";
import axios from "axios";
import { fetchPost } from "client";
import { RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE } from "const";
import { Drawer } from "vaul";


const CampaignListDrawer = ({campaign, campaigngListed, onCampaignListedChange }: 
    {campaign: any, campaigngListed: boolean, onCampaignListedChange: (status: boolean) => void }) => {

    //console.log('campaigngListed', campaigngListed)

    const hanleList = async () => {
            let res = await axios.post('/api/campaign/list', {
                campaign_event_id: campaign.event_id,
            })
            if (res.status === 200) {
                onCampaignListedChange(true)
                console.log('campaign listed')
                window.location.reload()
            } else {
                console.log('Failed to list campaign')
            }
        }

        const hanleUnList = async () => {
            let res = await axios.post('/api/campaign/unlist', {
                campaign_event_id: campaign.event_id
            })
            if (res.status === 200) {
                onCampaignListedChange(false)
                console.log('campaign unlisted')
                window.location.reload()
            } else {
                console.log('Failed to unlist campaign')
            }
        }

    return (
        <Drawer.Root dismissible={false} open={campaigngListed}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">{campaign.status == 'LISTED' ? ('UnList Campaign in Marketplace') : ('List Campaign in Marketplace')}</Drawer.Title>
                <div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to {campaign.status == 'LISTED' ? ('unlist') : ('list')} this campaign in the marketplace?</div>
                {/* <div className="text-white text-sm font-normal font-default px-5 mt-2">Listing this campaign will make it available for other users to purchase. You can always unlist it later if needed.</div> */}
                <div className="flex justify-around mt-20">
                    {campaign.status == 'LISTED' ? (
                        <button onClick={hanleUnList} className="bg-sky py-3 rounded-xl">
                            <span className="font-bold text-white px-10">Confirm</span>
                        </button>
                    ) : (
                        <button onClick={hanleList} className="bg-sky py-3 rounded-xl">
                            <span className="font-bold text-white px-10">Confirm</span>
                        </button>
                    )}
                    <button onClick={() => onCampaignListedChange(false)} className="bg-white py-3 rounded-xl">
                        <span className="font-bold text-purpple px-10">Cancel</span>
                    </button>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default CampaignListDrawer   