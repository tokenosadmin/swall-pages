import IconButtonDisabled from "../ui/icon-button-disabled";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import IconButton from "../ui/icon-button";
import { incrementTotalClicks } from "~/client";
import { GiReceiveMoney } from "react-icons/gi";
import { useState } from "react";
import { useEffect } from "react";
import { convertWith2Decimals } from "~/utils";



export default function CampaignClaimActions({campaign, referral, myAddress, usdMistRefereePerClaim, decimals, claimed}:
     {campaign: any, referral: any, myAddress: any, usdMistRefereePerClaim: any, decimals: any, claimed: boolean }) {

    const [countdown, setCountdown] = useState(15);
    const [earn, setEarn] = useState(false);
    //const [claimed, setClaimed] = useState(false);

    useEffect(() => {
        //console.log('countdown ' + countdown)
            if (countdown > 0) {
                const timer = setTimeout(() => {
                    //console.log('countdown ' + countdown)
                    setCountdown(countdown - 1);
                }, 1000);
                return () => clearTimeout(timer);
            } else {
                setEarn(true);
            }
    }, [countdown, claimed]);
    
    const handleCTA = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        // INSERT_YOUR_CODE
       // if (navigator.userAgent.includes('Safari') && !navigator.userAgent.includes('Chrome')) {
            window.location.href = campaign.destination_url;
        //} else {
          //  window.open(campaign.destination_url, '_blank');
       // }
       // window.open(campaign.destination_url, '_blank')
    }

    const handleEarn = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        window.location.replace(`/campaign/claim/${campaign.event_id}/${campaign.owner}/${referral}/${myAddress}`)
    }

    useEffect(() => {
        //console.log(claimed)
        //if (claim) {
            if (countdown > 0) {
                const timer = setTimeout(() => {
                    //console.log('countdown ' + countdown)
                    setCountdown(countdown - 1);
                }, 1000);
                return () => clearTimeout(timer);
            } else {
               // if (!claimed) {
                setEarn(true);
               // }
            }
        //}
    }, [countdown, claimed]);
    
    
    return (
        <>
            <div className="grid grid-cols-4 items-center p-2 border-b-2 border-violet-950">
                <div className="text-base-normal flex flex-col gap-y-2 leading-tight col-span-3">
                    <div className="text-base-bold leading-tight">{campaign.cta_header}</div>
                    <div className="text-sm-normal leading-tight">{campaign.cta_description}</div>
                </div>
                <div onClick={handleCTA} className="flex flex-col items-center col-span-1">
                    <div className="flex flex-col justify-center items-center">
                        <IconButton onClick={handleCTA}>
                            <FaArrowUpRightFromSquare className="w-5 h-5 text-white"/>
                        </IconButton>
                        <div className="text-sky text-sm-bold leading-tight">{campaign.cta_button}</div>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-4 items-center p-2">
                {/* <div className="w-full h-12 py-1 px-4 bg-violet-950 rounded-lg flex-col justify-center items-center gap-2.5 inline-flex overflow-hidden col-span-1">
                    <div className="text-center text-yellow text-xl font-bold font-default">Cash<br/>USD {usdMistRefereePerClaim && decimals && convertWith2Decimals(usdMistRefereePerClaim, decimals)}</div>
                </div>
                <div className="text-base-normal flex flex-col gap-y-2 leading-tight col-span-1">
                    <div className="text-sm-normal leading-tight">Your reward unlocks when the countdown ends.</div>
                </div> */}
                <div className="grid grid-cols-4 col-span-3">
                    <div className="w-32 py-1 px-4 bg-violet-950 rounded-lg flex-col justify-center items-center gap-2.5 inline-flex overflow-hidden col-span-2">
                    <div className="text-center text-yellow text-xl font-bold font-default">Cash<br/>USD {usdMistRefereePerClaim && decimals && convertWith2Decimals(usdMistRefereePerClaim, decimals)}</div>
                </div>
                <div className="text-base-normal flex flex-col gap-y-2 leading-tight col-span-2">
                    <div className="text-sm-normal leading-tight">Your cash reward is waiting, go ahead and grab it now!</div>
                    </div>
                </div>
                {earn && !claimed && <div onClick={handleEarn} className="flex flex-col items-center col-span-1">
                    <div className="flex flex-col justify-center items-center">
                        <IconButton onClick={handleEarn}>
                            <GiReceiveMoney className="w-5 h-5 text-white"/>
                        </IconButton>
                        <div className="text-sky text-sm-bold leading-tight">Earn</div>
                    </div>
                </div>}
                {earn && claimed && <div onClick={() => {}} className="flex flex-col items-center col-span-1">
                    <div className="flex flex-col justify-center items-center">
                        <IconButtonDisabled>
                            <GiReceiveMoney className="w-5 h-5 text-white"/>
                        </IconButtonDisabled>
                        <div className="text-sky/50 text-sm-bold leading-tight">Earn</div>
                    </div>
                </div>}
                {!earn && <div className="flex flex-col items-center col-span-1">
                    <IconButton onClick={() => {}}>
                        <div className="text-white text-sm font-semibold font-default">{countdown}</div>
                    </IconButton>
                </div>}
            </div>
        </>
    )
}