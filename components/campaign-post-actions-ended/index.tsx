import { IoSearchOutline } from "react-icons/io5";
import { IoChatboxOutline, IoGiftOutline } from "react-icons/io5";

import { incrementTotalAdImpressions, incrementTotalClicks } from "~/client";
import { CAMPAIGN_MARKETPLACE_ROUTE, CHANNEL_DETAILS_ROUTE } from "~/const";
import { MdOutlineGroupAdd } from "react-icons/md";
import IconButton from "../ui/icon-button";


export default function CampaignPostActionsEnded({campaign, myAddress, onClaimChange, channel, referral}: 
    {campaign: any, myAddress: any, onClaimChange: (value: boolean) => void, channel: any, referral: any}) {
    
    
    const handleView = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        window.location.replace(`/chat/campaign/${campaign.event_id}/${campaign.owner}/${referral}/${myAddress}`)
    }

    const handleExplore = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        window.location.replace(`/${CAMPAIGN_MARKETPLACE_ROUTE}/${myAddress}`)
    }

    const handleJoin = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        window.location.replace(`${CHANNEL_DETAILS_ROUTE}/${channel?.event_id}/${channel?.owner}/${myAddress}`)
    }
    
    return (
        <>
            <div className="text-base-bold px-2 mb-2 border-b-4 border-violet-950 py-3">Join the Fun and Cash In!</div>
            <div className="grid grid-cols-4 items-center border-b-2 border-zinc-200 px-2">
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
            <div className="grid grid-cols-4 items-center pt-2 border-b-2 border-zinc-200 px-2">
                <div className="flex flex-col col-span-3">
                    <div className="text-sm-bold leading-tight">Join the Channel</div>
                    <div className="text-xs-normal leading-tight">Be part of the community! Share rewards, grow together, and boost your earnings effortlessly!!</div>
                </div>
                <div onClick={handleJoin} className="flex flex-col items-center col-span-1">
                    <IconButton onClick={handleJoin}>
                        <MdOutlineGroupAdd className="w-5 h-5 text-white"/>
                    </IconButton>
                    <div className="text-sky text-sm font-semibold font-default text-center">
                        Join
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-4 pt-2 border-b-8 border-yellow px-2">
                <div className="flex flex-col col-span-3">
                    <div className="text-sm-bold leading-tight">Join the Channel</div>
                    <div className="text-xs-normal leading-tight">Be part of the community! Share rewards, grow together, and boost your earnings effortlessly!!</div>
                </div>
                <div className="flex flex-col items-center col-span-1">
                    <div onClick={handleExplore}>
                        <IconButton onClick={handleExplore}>
                            <IoSearchOutline className="w-5 h-5 text-white"/>
                        </IconButton>
                        <div className="text-sm-bold text-sky">Explore</div>
                    </div>
                </div>
            </div>
        </>
    )
}