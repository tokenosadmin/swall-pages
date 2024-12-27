import { CAMPAIGN_DETAILS_ROUTE } from "const";
import CampaignListDrawer from "components/campaign-list-confirm-drawer";
import { CAMPAIGN_STATS_ROUTE } from "const";
import { useEffect, useState } from "react";
import { fetchPost } from "client";
import CampaignFollowConfirmDrawer from "components/campaign-follow-confirm-drawer";


export default function CampaignListMenuItem({campaign, myAddress, currentAddress}: {campaign: any, myAddress: string, currentAddress: string}) {
    
    let isOwner = campaign.owner == myAddress
    let isListed = campaign.status == 'LISTED'
    let [listConfirm, setListConfirm] = useState(false)
    let [followConfirm, setFollowConfirm] = useState(false)
    const [followStatus, setFollowStatus] = useState(false)

    useEffect(() => {
        //console.log('follow status', campaign.event_id, myAddress)
        const fetchFollowStatus = async () => {
            const res = await fetchPost('/api/campaign/checkFollow', {
                campaign_event_id: campaign.event_id,
                follower_address: myAddress,
            })
            console.log('follow status', res)
            setFollowStatus(res )
        }
        fetchFollowStatus()
    }, [])

    const hanleListConfirmChange = async (status: boolean) => {
        console.log('campaign listed change')
        setListConfirm(status)
    }

    const hanleFollowConfirmChange = async (status: boolean) => {
        console.log('campaign follow change')
        setFollowConfirm(status)
    }

    const handleReport = () => {
        console.log('report')
    }

    // const handleFollow = async () => {
    //     const res = await fetchPost('/api/campaign/follow', {
    //         campaign_id: campaign.campaign_id,
    //         campaign_post_id: campaign.post_id,
    //         campaign_event_id: campaign.event_id,
    //         campaign_owner_address: campaign.owner,
    //         follower_address: myAddress,
    //         current_address: currentAddress
    //     })
    //     console.log(res)
    // }

    // const handleUnfollow = async () => {
    //     const res = await fetchPost('/api/campaign/unfollow', {
    //         campaign_id: campaign.campaign_id,
    //         campaign_post_id: campaign.post_id,
    //         campaign_event_id: campaign.event_id,
    //         campaign_owner_address: campaign.owner,
    //         follower_address: myAddress,
    //         current_address: currentAddress
    //     })
    //     console.log(res)
    // }

    // const handleUnlist = () => {
    //     console.log('unlist')
    // }

    // const handleList = () => {
    //     console.log('list')
    // }

    return (
        <>
            <div onClick={() => window.location.replace(`${CAMPAIGN_STATS_ROUTE}/${campaign.event_id}/${campaign.owner}`)} 
                className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">
                    View Stats
            </div>
            {isOwner && isListed && (
                <>
                    <div onClick={() => setListConfirm(true)} 
                        className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">UnList</div>
                    <CampaignListDrawer campaign={campaign} listed={isListed} listConfirm={listConfirm}  onListConfirmChange={hanleListConfirmChange}/>
                </>
            )}
            {isOwner && !isListed && (
                <>
                    <div onClick={() => setListConfirm(true)} 
                    className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">List</div>
                    <CampaignListDrawer campaign={campaign} listed={isListed} listConfirm={listConfirm}  onListConfirmChange={hanleListConfirmChange}/>
                </>
            )}
            {!isOwner && !followStatus && (
                <>
                    <div onClick={() => setFollowConfirm(true)} 
                    className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">Follow</div>
                    <CampaignFollowConfirmDrawer campaign={campaign} followStatus={followStatus} followConfirm={followConfirm} onFollowConfirmChange={hanleFollowConfirmChange} myAddress={myAddress} currentAddress={currentAddress}/>
                </>
            )}
            {!isOwner && followStatus && (
                <>
                    <div onClick={() => setFollowConfirm(true)} 
                    className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">Unfollow</div>
                    <CampaignFollowConfirmDrawer campaign={campaign} followStatus={followStatus} followConfirm={followConfirm} onFollowConfirmChange={hanleFollowConfirmChange} myAddress={myAddress} currentAddress={currentAddress}/>
                </>
            )}
            <div onClick={handleReport} 
            className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">Report</div>
        </>
    )
}