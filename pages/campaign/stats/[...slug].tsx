import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { CAMPAIGN_DETAILS_ROUTE, CAMPAIGN_MY_CAMPAIGNS_ROUTE, SUI_MIST } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { HiEllipsisHorizontal } from "react-icons/hi2";
import { IoGiftOutline } from "react-icons/io5";
import * as Popover from '@radix-ui/react-popover';
import { getCampaignStatsKV, getProfileKV } from "client";
import { GetServerSideProps } from "next";
import { getCampaignKV } from "client";
import { useEffect, useState } from "react";
import { CHANNEL_ORACLE_OBJECT_ID } from "lib/api/move";
import { sui } from "lib/api/shinami";
import moment from "moment";
import BottomNav from "~/components/nav/BottomNav";

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let campaign_post_id = slug[0]
    let campaign_post_owner = slug[1]
    let campaign = await getCampaignKV(campaign_post_owner, campaign_post_id)
    //console.log('campaign', campaign)
    if (!campaign) {
        return { 
            redirect: {
                destination: '/campaignNotFound',
                permanent: false,
            },
        }
    }
    let campaignStats = await getCampaignStatsKV(campaign_post_owner, campaign_post_id)
    //console.log('campaignStats', campaignStats)
    let profile = await getProfileKV(campaign_post_owner)
    return { props: { campaign: campaign, profile: profile, campaignStats: campaignStats } };
}


export default withZkLoginSessionRequired( ({campaign, campaignStats}: {campaign: any, campaignStats: any}) => {

    const [suiUSDMIST, setSuiUSDMIST] = useState(0)
    const [budget, setBudget] = useState(0)
    //const [budgetSUI, setBudgetSUI] = useState(0)
    const [claimedBudget, setClaimedBudget] = useState(0)
    const [numOfReferrals, setNumOfReferrals] = useState(0)
    const [numOfReferees, setNumOfReferees] = useState(0)
    const [campaignOwnerRewardPercentage, setCampaignOwnerRewardPercentage] = useState(0)
    const [campaignReferralRewardPercentage, setCampaignReferralRewardPercentage] = useState(0)
    const [campaignRefereeRewardPercentage, setCampaignRefereeRewardPercentage] = useState(0)
    const [campaignEndDate, setCampaignEndDate] = useState(0)
    const [campaignStartDate, setCampaignStartDate] = useState(0)
    const [countdown, setCountdown] = useState({days: 0, hours: 0, minutes: 0, seconds: 0});

    useEffect(() => {
        const getPrice = async () => {
            let suiUsePriceData: any= await sui.getObject({
                id: CHANNEL_ORACLE_OBJECT_ID,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            })
            //console.log(suiUsePriceData.data?.content?.fields.price)
            let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
            setSuiUSDMIST(suiUSDMIST)

        }
        getPrice()
    }, [campaign])

    useEffect(() => {
        const getClaimed = async () => {
            let campaignData: any = await sui.getObject({
                id: campaign.campaign_id,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            })
            setBudget(campaignData.data?.content?.fields.budget)
            setClaimedBudget(campaignData.data?.content?.fields.claimed_budget)
            setNumOfReferrals(campaignData.data?.content?.fields.no_of_referrals)
            setNumOfReferees(campaignData.data?.content?.fields.no_of_claimed_referees)
            setCampaignOwnerRewardPercentage(campaignData.data?.content?.fields.campaign_owner_reward_percentage)
            setCampaignReferralRewardPercentage(campaignData.data?.content?.fields.campaign_referral_reward_percentage)
            setCampaignRefereeRewardPercentage(campaignData.data?.content?.fields.campaign_referee_reward_percentage)
            setCampaignEndDate(campaignData.data?.content?.fields.campaign_end_date)
            setCampaignStartDate(campaignData.data?.content?.fields.campaign_start_date)
        }
        getClaimed()
    }, [campaign])

    useEffect(() => {
        const calculateCountdown = () => {
            const futureDate = moment(moment(campaign.campaign_end_date).format('YYYY-MM-DD 00:00:00'));
            //const futureDate = moment(campaign.campaign_end_date);
            //console.log(futureDate)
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

        // Update every second
        const interval = setInterval(calculateCountdown, 1000);

        // Cleanup interval on component unmount
        return () => clearInterval(interval);
    }, [campaign]);

    return (
        <div className="w-screen h-auto px-2 py-2">
            <div className="grid grid-cols-3 p-2">
                <div onClick={() => window.location.replace(`${CAMPAIGN_MY_CAMPAIGNS_ROUTE}`)} 
                className="text-sky w-5 h-5 col-span-1">
                    <ArrowLeftIcon/>
                </div>
                <div className="text-sky text-lg font-bold font-default leading-snug col-span-1 flex justify-center items-center">View Stats</div>
                <div className="text-sky text-sm font-bold font-default leading-snug col-span-1"></div>
            </div>
            <div className="p-2 border border-violet-950 rounded-xl">
                <div className="h-44 bg-violet-950 rounded-xl">

                </div>
                <div className="flex justify-between mt-2 w-full">
                    <div className="text-base text-violet-950 font-bold font-default">
                        {campaign.campaign_name}
                    </div>
                </div>
                <div className="flex justify-between w-full">
                    <div className="flex flex-col gap-y-1">
                        <div className="text-sm text-violet-950 flex items-center gap-x-1">
                            <div className=" text-violet-950">
                                <IoGiftOutline className="w-4 h-4"/>
                            </div>
                            <div className="text-sm text-violet-950">
                            USD$ {campaign.budget}  <span className="text-zinc-500 text-xs">≈ ({Math.round((Number(campaign.budget)) / suiUSDMIST * SUI_MIST * 100) / 100} SUI) </span>
                            </div>
                        </div>
                        <div className="text-sm text-violet-950 flex items-center gap-x-1">
                            <div className="text-sm text-violet-950">
                            {Math.floor((Number(claimedBudget) / Number(campaign.budget_sui)) * 10000) / 100} %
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
                            {countdown.days} days {countdown.hours} hours {countdown.minutes} minutes {countdown.seconds} seconds
                            </div>
                        </div>
                        <div className="text-sm text-violet-950 flex items-center gap-x-5">
                            <div className="text-sm text-violet-950">
                                Channel: 
                            </div>
                            <a className="text-sm text-sky underline">
                                Channel Name
                            </a>
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-2 pb-20">
                <div className="text-base text-violet-950 font-bold font-default">
                    Summary
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Impressions</div>
                    <div className="text-sm text-violet-950 font-normal font-default">{campaignStats?.totalImpressions} page views</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Ad Impressions</div>
                    <div className="text-sm text-violet-950 font-normal font-default">{campaignStats?.totalAdImpressions} page views</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Clicks</div>
                    <div className="text-sm text-violet-950 font-normal font-default">{campaignStats?.totalClicks} clicks</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Referrals</div>
                    <div className="text-sm text-violet-950 font-normal font-default">{numOfReferrals}</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Referees</div>
                    <div className="text-sm text-violet-950 font-normal font-default">{numOfReferees}</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Link Shares</div>
                    <div className="text-sm text-violet-950 font-normal font-default">{campaignStats?.totalShares}</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Rewards Claimed</div>
                    <div className="text-sm text-violet-950 font-normal font-default">≈ USD {Math.round((Number(claimedBudget)/ SUI_MIST * suiUSDMIST/ SUI_MIST) * 100) / 100} ({Math.round((Number(claimedBudget)/ SUI_MIST) * 100) / 100} SUI)</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Rewards Earned by Campaign Owner</div>
                    <div className="text-sm text-violet-950 font-normal font-default">≈ USD {Math.round((Number(claimedBudget) * (campaignOwnerRewardPercentage / 100 )/ SUI_MIST * suiUSDMIST/ SUI_MIST) * 100) / 100} ({Math.round((Number(claimedBudget) * (campaignOwnerRewardPercentage / 100 )/ SUI_MIST) * 100) / 100} SUI)</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Rewards Earned by Referrers</div>
                    <div className="text-sm text-violet-950 font-normal font-default">≈ USD {Math.round((Number(claimedBudget) * (campaignReferralRewardPercentage / 100 )/ SUI_MIST * suiUSDMIST/ SUI_MIST) * 100) / 100} ({Math.round((Number(claimedBudget) * (campaignReferralRewardPercentage / 100 )/ SUI_MIST) * 100) / 100} SUI)</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Rewards Earned by Referees</div>
                    <div className="text-sm text-violet-950 font-normal font-default">≈ USD {Math.round((Number(claimedBudget) * (campaignRefereeRewardPercentage / 100 )/ SUI_MIST * suiUSDMIST/ SUI_MIST) * 100) / 100} ({Math.round((Number(claimedBudget) * (campaignRefereeRewardPercentage / 100 )/ SUI_MIST) * 100) / 100} SUI)</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Remaining Budget</div>
                    <div className="text-sm text-violet-950 font-normal font-default">≈ USD {Math.round(Number( (campaign.budget_sui - Number(claimedBudget)) / SUI_MIST * suiUSDMIST/ SUI_MIST ) * 100) / 100} ({Math.round(Number( (campaign.budget_sui - Number(claimedBudget)) / SUI_MIST) * 100) / 100} SUI)</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Campaign Duration</div>
                    <div className="text-sm text-violet-950 font-normal font-default">{moment.duration(campaignEndDate - campaignStartDate).days()} days</div>
                </div>
            </div>
            <BottomNav index={3} user={null}/>
        </div>
    )
})