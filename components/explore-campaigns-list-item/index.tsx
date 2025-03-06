import { HiEllipsisHorizontal } from "react-icons/hi2";
import { IoGiftOutline } from "react-icons/io5";
import { FaChevronRight } from "react-icons/fa";
import * as Popover from '@radix-ui/react-popover';
import { CAMPAIGN_DETAILS_ROUTE, CAMPAIGN_POST_ROUTE, POST_CHANNEL_ROUTE, SUI_MIST } from "const";
import { useEffect } from "react";
import { CHANNEL_ORACLE_OBJECT_ID } from "lib/api/move";
import { useState } from "react";
import { sui } from "lib/api/shinami";
import moment from "moment";
import CampaignListMenuItem from "components/campaign-list-menu-item";
import { fetchPost, getChannelByEventId } from "client";
import { convertWith4Decimals } from "~/utils";
import IconButton from "../ui/icon-button";


export default function ExploreCampaignsListItem({campaign, myAddress, user}: {campaign: any, myAddress: string, user: any}) {

    const [countdown, setCountdown] = useState({days: 0, hours: 0, minutes: 0, seconds: 0});
    const [channel, setChannel] = useState<any>(null)
    const [coinName, setCoinName] = useState('')
    const [coinDecimals, setCoinDecimals] = useState(0)
    const [claimedTokenMist, setClaimedTokenMist] = useState(0)
    
    useEffect(() => {
        const futureDate = moment(moment(campaign.campaign_end_date).format('YYYY-MM-DD 00:00:00'));
        const now = moment();
        const calculateCountdown = () => {
            // Update every second
            const futureDate = moment(moment(campaign.campaign_end_date).format('YYYY-MM-DD 00:00:00'));
            const now = moment();
            setCountdown({
                days: futureDate.diff(now, 'days'),
                hours: futureDate.diff(now, 'hours') % 24,
                minutes: futureDate.diff(now, 'minutes') % 60,
                seconds: futureDate.diff(now, 'seconds') % 60
            });
        };

        // Initial calculation
        calculateCountdown();

        const interval = setInterval(calculateCountdown, 1000);

        const diff = futureDate.diff(now);
        if (diff <= 0) {
            clearInterval(interval);
            setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
            return;
        }

        // Cleanup interval on component unmount
        return () => clearInterval(interval);
    }, []);

    // useEffect(() => {
    //     const getPrice = async () => {
    //         let suiUsePriceData: any= await sui.getObject({
    //             id: CHANNEL_ORACLE_OBJECT_ID,
    //             options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
    //         })
    //         //console.log(suiUsePriceData.data?.content?.fields.price)
    //         let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
    //         setSuiUSDMIST(suiUSDMIST)

    //     }
    //     getPrice()
    // }, [campaign])

    // useEffect(() => {
    //     const getClaimed = async () => {
    //         let campaignData: any = await sui.getObject({
    //             id: campaign.campaign_id,
    //             options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
    //         })
    //         setClaimedBudget(campaignData.data?.content?.fields.claimed_budget)
    //         //console.log(campaignData.data?.content?.fields.claimed_budget)
    //     }
    //     getClaimed()
    // }, [campaign])

    // useEffect(() => {
    //     const getChannel = async () => {
    //         let channel = await getChannelByEventId(campaign.channel_event_id)
    //         setChannel(channel)
    //     }
    //     getChannel()
    // }, [campaign])
    useEffect(() => {
        const getData = async () => {
            let channel = await getChannelByEventId(campaign.channel_event_id)
            setChannel(channel)
            let coinData = await fetchPost('/api/coin/getkv', {
                typeName: campaign.payment_token_type
            })  
            if (coinData) {
                setCoinName(coinData.name || '')
                setCoinDecimals(coinData.decimals || 0)
            }
            let campaignData: any = await sui.getObject({
                id: campaign.campaign_id,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            })
            setClaimedTokenMist(campaignData.data?.content?.fields.claimed_budget_token_mist_value)
        }
        getData()
    }, [campaign])

    // const hanleCampaignListedChange = async (status: boolean) => {
    //     console.log('campaign listed change')
    //     setCampaignListed(status)
    //     window.location.reload()
    // }

    return (
    <div className="px-2 relative mt-2">
        {/* {campaignListed && <div className="text-sm text-violet-950">Campaign listed successfully</div>} */}
        <div className="p-2 border border-violet-950 rounded-xl">
            <div className="h-44 bg-violet-950 rounded-xl">
                <img src={channel?.banner} alt="campaign" className="w-full h-full object-cover rounded-xl"/>
            </div>
            <div className="flex justify-between mt-2 w-full">
                <div className="text-base text-violet-950 font-bold font-default">
                    {campaign.campaign_name}
                </div>
                <div className="text-sm text-violet-950">
                    <Popover.Root>
                        <Popover.Trigger asChild>
                            <HiEllipsisHorizontal className="w-8 h-8 text-sky"/>
                        </Popover.Trigger>
                        <Popover.Anchor/>
                        <Popover.Portal>
                            <Popover.Content className="bg-sky focus:outline-none" side='left' align='end' sideOffset={0} alignOffset={0}>
                                <CampaignListMenuItem campaign={campaign} myAddress={myAddress} currentAddress={user.wallet}/>
                                {/* <div onClick={() => window.location.replace(`${CAMPAIGN_DETAILS_ROUTE}/${campaign.event_id}/${campaign.owner}`)} 
                                className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">
                                    View Stats
                                </div>
                                {campaign.status == 'LISTED' ? (
                                    <>
                                        <div onClick={() => setCampaignListed(true)} 
                                        className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">UnList</div>
                                        <CampaignListDrawer campaign={campaign} campaigngListed={campaignListed} onCampaignListedChange={hanleCampaignListedChange}/>
                                    </>
                                ) : (
                                    <>
                                        <div onClick={() => setCampaignListed(true)} 
                                        className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">List</div>
                                        <CampaignListDrawer campaign={campaign} campaigngListed={campaignListed} onCampaignListedChange={hanleCampaignListedChange}/>
                                    </>
                                )}

                                
                                <div onClick={() => window.location.replace(`${CAMPAIGN_DETAILS_ROUTE}/${campaign.event_id}/${campaign.owner}/${myAddress}`)} 
                                className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">Report</div> */}
                            </Popover.Content>
                        </Popover.Portal>
                    </Popover.Root> 
                </div>
            </div>
            <div className="flex justify-between w-full">
                <div className="flex flex-col gap-y-1">
                    <div className="text-sm text-violet-950 flex items-center gap-x-1">
                        <div className=" text-violet-950">
                            <IoGiftOutline className="w-4 h-4"/>
                        </div>
                        <div className="text-sm text-violet-950">
                                USD$ {campaign.budget_usd}  <span className="text-zinc-500 text-xs">≈ { convertWith4Decimals(campaign.budget_token_mist_value, coinDecimals)} {coinName} </span>
                            </div>
                        </div>
                        <div className="text-sm text-violet-950 flex items-center gap-x-1">
                        <div className="text-sm text-violet-950">
                            {Math.round((Number(claimedTokenMist) / Number(campaign.budget_token_mist_value)) * 100)}%
                        </div>
                        <div className="text-sm text-violet-950">
                            Claimed
                        </div>
                    </div>
                    <div className="flex items-center gap-x-8">
                        <div className="text-sm text-violet-950">
                            Expiry: 
                        </div>
                        <div className="text-sm text-violet-950">
                        <div>{countdown.days} days, {countdown.hours} : {countdown.minutes} : {countdown.seconds}</div>
                        </div>
                    </div>
                    <div className="text-sm text-violet-950 flex items-center gap-x-5">
                        <div className="text-sm text-violet-950">
                            Channel: 
                        </div>
                        <a href={`${POST_CHANNEL_ROUTE}/${channel?.event_id}/${channel?.owner}/${myAddress}`} className="text-sm text-sky underline">
                            {channel?.channel_name}
                        </a>
                    </div>
                </div>
                {/* <div onClick={() => window.location.replace(`${CAMPAIGN_POST_ROUTE}/${campaign.event_id}/${campaign.owner}/${myAddress}/${myAddress}`)} className="w-9 h-9 bg-sky rounded-full mt-4 mr-2 flex items-center justify-center">
                    <FaChevronRight className="w-4 h-4 text-white"/>
                </div> */}
                <IconButton onClick={() => window.location.replace(`${CAMPAIGN_POST_ROUTE}/${campaign.event_id}/${campaign.owner}/${campaign.owner}/${myAddress}`)}>
                    <FaChevronRight className="w-4 h-4 text-white"/>
                </IconButton>
            </div>
        </div>

    </div>
    )
}   