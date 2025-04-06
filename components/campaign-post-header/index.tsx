import { IoMdTime } from "react-icons/io";
import { CAMPAIGN_MARKETPLACE_ROUTE, CAMPAIGN_POST_ROUTE } from "~/const";


export default function CampaignPostHeader( {campaign, campaignCountdown, referral, myAddress}: 
    {campaign: any, campaignCountdown: any, referral: any, myAddress: any} ) {


    const handleHome = () => {
        window.location.replace(`${CAMPAIGN_POST_ROUTE}/${campaign.event_id}/${campaign.owner}/${referral}/${myAddress}`)
    }

    const handleMyCampaigns = () => {
        window.location.replace(`${CAMPAIGN_MARKETPLACE_ROUTE}/${myAddress}`)
    }

    return (
        <>
            <div className="flex justify-between items-end py-2 px-4">
                <div className="flex justify-center items-center">
                    <img src="/images/swall.png" width={70} height={38}/>
                </div>
                <div className="flex flex-col items-end">
                    <div className="flex items-center gap-x-2">
                        <IoMdTime className="w-6 h-6"/>
                        <div className="text-violet-950 text-sm font-semibold font-default leading-tight">
                        {campaignCountdown.days} days {campaignCountdown.hours} : {campaignCountdown.minutes} : {campaignCountdown.seconds}
                        </div>
                    </div>
                </div>
            </div>
            <div className="flex gap-x-4 justify-center py-3">
                <div className="bg-sky w-36 h-6 rounded-lg" onClick={handleHome}>
                    <div className="text-sm font-semibold font-default text-center text-white hover:cursor-pointer">Home</div>
                </div>
                <div className="bg-sky w-36 h-6 rounded-lg" onClick={handleMyCampaigns}>
                    <div className="text-sm font-semibold font-default text-center text-white hover:cursor-pointer">My Campaigns</div>
                </div>  
            </div>
        
        </>
    )
}