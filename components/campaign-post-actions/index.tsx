import { IoShareSocialOutline } from "react-icons/io5";
import { IoChatboxOutline, IoGiftOutline } from "react-icons/io5";
import { incrementTotalAdImpressions, incrementTotalClicks, incrementTotalShares } from "~/client";
import { convertWith2Decimals } from "~/utils";
import IconButton from "../ui/icon-button";


export default function CampaignPostActions({campaign, myAddress, onClaimChange, usdMistReferralPerClaim, decimals, referral, usdMistRefereePerClaim}: 
    {campaign: any, myAddress: any, onClaimChange: (value: boolean) => void, usdMistReferralPerClaim: any, decimals: any, referral: any, usdMistRefereePerClaim: any}) {
    
    
    const handleView = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        window.location.replace(`/chat/campaign/${campaign.event_id}/${campaign.owner}/${referral}/${myAddress}`)
    }

    const handleClaim = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        await incrementTotalAdImpressions(campaign.owner, campaign.event_id)
        onClaimChange(true)
    }

    const handleShare = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        await incrementTotalShares(campaign.owner, campaign.event_id)
        window.location.replace(`/campaign/refer/${campaign.event_id}/${campaign.owner}/${referral}/${myAddress}`)
    }
    
    return (
        <>
            <div className="text-base-bold px-2 mb-2 border-b-4 border-violet-950 py-3">Join the Fun and Cash In!</div>
                <div className="grid grid-cols-4 items-center border-b-2 border-violet-950 px-2 pb-2">
                    <div className="flex flex-col col-span-3">
                        <div className="text-base-bold">Feel the Buzz</div>
                        <div className="text-sm-normal leading-tight">
                            <div className="text-xs-normal leading-tight w-72">Discover what others are saying and join the conversation!</div>
                        </div>
                    </div>
                    <div onClick={handleView} className="flex flex-col items-center col-span-1">
                        <IconButton onClick={handleView}>
                            <IoChatboxOutline className="w-5 h-5 text-white"/>
                        </IconButton>
                        <div className="text-sky text-sm font-semibold font-default leading-tight">View</div>
                    </div>
                </div>
                <div className="grid grid-cols-4 items-center pt-2 border-b-2 border-violet-950 px-2 pb-2">
                    <div className="grid grid-cols-4 col-span-3">
                        <div className="w-32 py-1 px-4 bg-violet-950 rounded-lg flex-col justify-center items-center gap-2.5 inline-flex overflow-hidden col-span-2">
                        <div className="text-center text-yellow text-xl font-bold font-default">Cash<br/>USD {usdMistRefereePerClaim && decimals && convertWith2Decimals(usdMistRefereePerClaim, decimals)}</div>
                    </div>
                    <div className="text-base-normal flex flex-col gap-y-2 leading-tight col-span-2">
                        <div className="text-sm-normal leading-tight">Your cash reward is waiting, go ahead and grab it now!</div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center col-span-1">
                        <div onClick={handleClaim}>
                            <IconButton onClick={handleClaim}>
                                <IoGiftOutline className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sky text-sm font-semibold font-default text-center">
                                Claim
                            </div>
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-4 pt-2 border-b-8 border-yellow px-2">
                    <div className="grid grid-cols-4 col-span-3">
                        <div className="w-32 py-1 px-4 bg-violet-950 rounded-lg flex-col justify-center items-center gap-2.5 inline-flex overflow-hidden col-span-2">
                        <div className="text-center text-yellow text-xl font-bold font-default">Cash<br/>USD {usdMistReferralPerClaim && decimals && convertWith2Decimals(usdMistReferralPerClaim, decimals)}</div>
                    </div>
                    <div className="text-base-normal flex flex-col gap-y-2 leading-tight col-span-2">
                        <div className="text-sm-normal leading-tight">Share and earn every time someone claims through your link!</div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center col-span-1">
                        <div onClick={handleShare}>
                            <IconButton onClick={handleShare}>
                                <IoShareSocialOutline className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sky text-sm font-semibold font-default leading-tight">Share</div>
                        </div>
                    </div>
                </div>
        
        
        </>
    )
}