import { IoChatboxOutline } from "react-icons/io5";
import { IoGiftOutline } from "react-icons/io5";
import { IoMdTime } from "react-icons/io";
import { IoShareSocialOutline } from "react-icons/io5";
import { IoSearchOutline } from "react-icons/io5";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { GetServerSideProps } from "next";
import { useEffect } from "react";
import { useState } from "react";
import moment from "moment";
import { CAMPAIGN_MARKETPLACE_ROUTE, CAMPAIGN_POST_ROUTE, CHANNEL_DETAILS_ROUTE, DEFAULT_AVATAR } from "const";
import { GiReceiveMoney } from "react-icons/gi";
import { fetchPost, getCampaignKV, getChannelByEventId, getPostByEventId, getProfileKV, incrementTotalAdImpressions, 
    incrementTotalClicks, incrementTotalImpressions, incrementTotalShares } from "client";
import CampaignPostItem from "components/campaign-post-item";
import IconButton from "~/components/ui/icon-button";
import { sui } from "~/lib/api/shinami";
import { convertWith2Decimals, getMultiplier } from "~/utils";
import { IoHomeOutline } from "react-icons/io5";
import IconButtonDisabled from "~/components/ui/icon-button-disabled";
import { MdOutlineGroupAdd } from "react-icons/md";
import CampaignPostActions from "~/components/campaign-post-actions";
import CampaignPostActionsEnded from "~/components/campaign-post-actions-ended";
import CampaignPostActionsClaimed from "~/components/campaign-post-actions-claimed";
import CampaignClaimActions from "~/components/campaign-claim-actions";

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let campaign_post_id = slug[0]
    let campaign_post_owner = slug[1]
    let campaign_post_referral = slug[2]
    let myAddress = slug[3]
    let campaign = await getCampaignKV(campaign_post_owner, campaign_post_id)
    if (!campaign) {
        return { 
            redirect: {
                destination: '/campaignNotFound',
                permanent: false,
            },
        }
    }
    await incrementTotalImpressions(campaign_post_owner, campaign_post_id)
    let profile = await getProfileKV(campaign_post_owner)
    return { props: { campaign: campaign, profile: profile,
        referral: campaign_post_referral, myAddress: myAddress } };
}


export default function CampaignPostPage({campaign, profile, referral, myAddress}:
     {campaign: any, profile: any, owner: any, referral: any, myAddress: any}) {

    const [claim, setClaim] = useState(false);
    const [claimed, setClaimed] = useState(false);
    const [earn, setEarn] = useState(false);
    const [countdown, setCountdown] = useState(15);
    const [post, setPost] = useState(null);
    const [channel, setChannel] = useState<any>(null);
    const [tokenUSDPriceMist, setTokenUSDPriceMist] = useState(0)
    const [coinName, setCoinName] = useState('')
    const [decimals, setDecimals] = useState(0)
    const [tokenMistRefereePerClaim, setTokenMistRefereePerClaim] = useState(0)
    const [usdMistRefereePerClaim, setUsdMistRefereePerClaim] = useState(0)
    const [usdMistReferralPerClaim, setUsdMistReferralPerClaim] = useState(0)
    const [campaignCountdown, setCampaignCountdown] = useState({days: 0, hours: 0, minutes: 0, seconds: 0});
    const [campaignEnded, setCampaignEnded] = useState(false);
    const [fullyClaimed, setFullyClaimed] = useState(false);

    useEffect(() => {
        async function fetchPost() {
            let post = await getPostByEventId(campaign.post_event_id)
            //console.log('campaign ' + JSON.stringify(campaign))
            // console.log('post', post)
            setPost(post)
            let channel = await getChannelByEventId(campaign.channel_event_id)
           // console.log('channel ' + JSON.stringify(channel))
            setChannel(channel)
            let campaignData: any = await sui.getObject({
                id: campaign.campaign_id,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            })
            let no_of_target_referees = campaignData.data?.content?.fields.no_of_target_referees
            let no_of_claimed_referees = campaignData.data?.content?.fields.no_of_claimed_referees
            if (no_of_claimed_referees == no_of_target_referees) {
                setFullyClaimed(true)
            }
        }
        fetchPost()
    }, [campaign])


    useEffect(() => {
        const getData = async () => {
            let coinData = await fetchPost("/api/coin/getkv", {
                typeName: campaign.payment_token_type
            })
            if (!coinData) {
                throw new Error('Coin data not found')
            }
            let tokenUSDPriceMist = coinData.usd_price_mist
            setTokenUSDPriceMist(tokenUSDPriceMist)
            let coinName = coinData.name
            setCoinName(coinName)
            let decimals = coinData.decimals
            //console.log('decimals', decimals)
            setDecimals(decimals)
            let tokenMistRefereePerClaim = Math.round((campaign.budget_token_mist_value) * (campaign.campaign_referee_reward_percentage / 100) / campaign.number_of_target_referees)
            let tokenMistReferralPerClaim = Math.round((campaign.budget_token_mist_value) * (campaign.campaign_referral_reward_percentage / 100) / campaign.number_of_target_referees)
            //console.log('tokenMistRefereePerClaim', tokenMistRefereePerClaim)
            setTokenMistRefereePerClaim(tokenMistRefereePerClaim)
            let usdMistRefereePerClaim = Math.round((tokenMistRefereePerClaim * tokenUSDPriceMist) / (getMultiplier(decimals)))
           // console.log('usdMistRefereePerClaim', tokenMistRefereePerClaim, tokenUSDPriceMist, usdMistRefereePerClaim)
            setUsdMistRefereePerClaim(usdMistRefereePerClaim)
            let usdMistReferralPerClaim = Math.round((tokenMistReferralPerClaim * tokenUSDPriceMist) / (getMultiplier(decimals)))
            //console.log('usdMistRefereePerClaim', usdMistRefereePerClaim)
            setUsdMistReferralPerClaim(usdMistReferralPerClaim)
            let claimData = await fetchPost("/api/claim/getkv", {
                claimerAddress: myAddress,
                campaign_event_id: campaign.event_id
            })
            if (claimData) {
                setClaimed(true)
            }
        }
        getData()
    }, [campaign])

   

    useEffect(() => {
        //console.log('countdown ' + countdown)
        if (claim) {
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
        }
    }, [countdown, claim, claimed]);

    useEffect(() => {
        const futureDate = moment(moment(campaign.campaign_end_date).format('YYYY-MM-DD 00:00:00'));
        const now = moment();
        const calculateCountdown = () => {
            const futureDate = moment(moment(campaign.campaign_end_date).format('YYYY-MM-DD 00:00:00'));
            const now = moment();
            setCampaignCountdown({
                days: futureDate.diff(now, 'days'),
                hours: futureDate.diff(now, 'hours') % 24,
                minutes: futureDate.diff(now, 'minutes') % 60,
                seconds: futureDate.diff(now, 'seconds') % 60
            });
        };

        // Initial calculation
        calculateCountdown();
        //console.log(campaign.campaign_end_date)
        if (moment().isAfter(moment(campaign.campaign_end_date))) {
            setCampaignEnded(true);
        }

        // Update every second
        const interval = setInterval(calculateCountdown, 1000);

        const diff = futureDate.diff(now);
        if (diff <= 0) {
            clearInterval(interval);
            setCampaignCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
            return;
        }

        // Cleanup interval on component unmount
        return () => clearInterval(interval);
    }, []);

    const handleClaimChange = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        await incrementTotalAdImpressions(campaign.owner, campaign.event_id)
        setClaim(true)
    }

    const handleEarn = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        window.location.replace(`/campaign/claim/${campaign.event_id}/${campaign.owner}/${referral}/${myAddress}`)
    }

    // const handleShare = async () => {
    //     await incrementTotalClicks(campaign.owner, campaign.event_id)
    //     await incrementTotalShares(campaign.owner, campaign.event_id)
    //     window.location.replace(`/campaign/refer/${campaign.event_id}/${campaign.owner}/${referral}/${myAddress}`)
    // }

    // const handleExplore = async () => {
    //     await incrementTotalClicks(campaign.owner, campaign.event_id)
    //     window.location.replace(`/${CAMPAIGN_MARKETPLACE_ROUTE}/${myAddress}`)
    // }

    const handleCTA = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        window.open(campaign.destination_url, '_blank')
    }

    // const handleView = async () => {
    //     await incrementTotalClicks(campaign.owner, campaign.event_id)
    //     window.location.replace(`/chat/campaign/${campaign.event_id}/${campaign.owner}/${myAddress}`)
    // }

    // const handleJoin = async () => {
    //     await incrementTotalClicks(campaign.owner, campaign.event_id)
    //     window.location.replace(`${CHANNEL_DETAILS_ROUTE}/${channel?.event_id}/${channel?.owner}/${myAddress}`)
    // }

    const handleHome = () => {
        window.location.replace(`${CAMPAIGN_POST_ROUTE}/${campaign.event_id}/${campaign.owner}/${referral}/${myAddress}`)
    }


    if (claim) {
        return (
            <div className="h-screen w-full grid grid-rows-12 pb-16 bg-yellow">
                <div className="row-span-2 flex justify-between items-end py-2 px-4">
                    <div className="flex justify-center items-center">
                        <img src="/images/swall.png" width={119} height={76}/>
                    </div>
                    <div className="flex flex-col items-end">
                        <IconButton onClick={handleHome}>
                            <IoHomeOutline  className="w-5 h-5 text-white"/>
                        </IconButton>
                        <div className="flex items-center gap-x-2">
                            <IoMdTime className="w-6 h-6"/>
                            <div className="text-violet-950 text-sm font-semibold font-default leading-tight">
                                {campaignCountdown.days} days {campaignCountdown.hours} : {campaignCountdown.minutes} : {campaignCountdown.seconds}
                            </div>
                        </div>
                    </div>
                </div>
                <div className="row-span-8 w-full h-full">
                    <img src={campaign.ad_image} className="w-full h-full object-cover" />
                </div>
                <div className="h-1/3 border-t-4 border-yellow w-full row-span-3">
                    <CampaignClaimActions campaign={campaign} referral={referral} myAddress={myAddress} 
                    usdMistRefereePerClaim={usdMistRefereePerClaim} decimals={decimals} claimed={claimed}/>
                    {/* <div className="grid grid-cols-3 items-center p-2 border-b-2 border-zinc-200">
                        <div className="text-base-normal flex flex-col gap-y-2 leading-tight col-span-2">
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
                    <div className="grid grid-cols-3 items-center p-2 border-b-8 border-yellow">
                        <div className="w-full h-12 py-1 px-4 bg-violet-950 rounded-lg flex-col justify-center items-center gap-2.5 inline-flex overflow-hidden col-span-1">
                            <div className="text-center text-yellow text-xl font-bold font-default">Cash<br/>USD {usdMistRefereePerClaim && decimals && convertWith2Decimals(usdMistRefereePerClaim, decimals)}</div>
                        </div>
                        <div className="text-base-normal flex flex-col gap-y-2 leading-tight col-span-1">
                            <div className="text-sm-normal leading-tight">Your reward unlocks when the countdown ends.</div>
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
                    </div> */}
                </div>
            </div>
        )
    }


    return (
        <div key={campaign.event_id} className="flex flex-col w-full h-screen bg-yellow">
            <div className="flex justify-between items-end py-2 px-4">
                <div className="flex justify-center items-center">
                    <img src="/images/swall.png" width={119} height={76}/>
                </div>
                <div className="flex flex-col items-end">
                    <IconButton onClick={handleHome}>
                        <IoHomeOutline  className="w-5 h-5 text-white"/>
                    </IconButton>
                    <div className="flex items-center gap-x-2">
                        <IoMdTime className="w-6 h-6"/>
                        <div className="text-violet-950 text-sm font-semibold font-default leading-tight">
                        {campaignCountdown.days} days {campaignCountdown.hours} : {campaignCountdown.minutes} : {campaignCountdown.seconds}
                        </div>
                    </div>
                </div>
            </div>
            <div className="w-full pb-10 bg-white">
                <CampaignPostItem post={post} profile={profile} owner={campaign.owner}/>
            </div>
            <div className="w-full bg-yellow max-h-fit">
                {/* <CampaignPostActions campaign={campaign} myAddress={myAddress} onClaimChange={handleClaimChange}
                    usdMistReferralPerClaim={usdMistReferralPerClaim} decimals={decimals} referral={referral} usdMistRefereePerClaim={usdMistRefereePerClaim}/> */}
                {campaignEnded && <CampaignPostActionsEnded campaign={campaign} myAddress={myAddress} onClaimChange={handleClaimChange} channel={channel}/>}
                {fullyClaimed && <CampaignPostActionsClaimed campaign={campaign} channel={channel} myAddress={myAddress} onClaimChange={handleClaimChange}/>}
                {!campaignEnded && !fullyClaimed && <CampaignPostActions campaign={campaign} myAddress={myAddress} onClaimChange={handleClaimChange}
                    usdMistReferralPerClaim={usdMistReferralPerClaim} decimals={decimals} referral={referral} usdMistRefereePerClaim={usdMistRefereePerClaim}/>}
                {/* <div className="text-base-bold px-2 mb-2 border-b-4 border-violet-950 py-3">Join the Fun and Cash In!</div> */}
                {/* <div className="grid grid-cols-4 items-center border-b-2 border-zinc-200 px-2">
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
                </div> */}
                {/* <div className="grid grid-cols-4 items-center pt-2 border-b-2 border-zinc-200 px-2">
                    {!campaignEnded && !fullyClaimed && <div className="grid grid-cols-4 col-span-3">
                        <div className="w-32 py-1 px-4 bg-violet-950 rounded-lg flex-col justify-center items-center gap-2.5 inline-flex overflow-hidden col-span-2">
                        <div className="text-center text-yellow text-xl font-bold font-default">Cash<br/>USD {usdMistRefereePerClaim && decimals && convertWith2Decimals(usdMistRefereePerClaim, decimals)}</div>
                    </div>
                    <div className="text-base-normal flex flex-col gap-y-2 leading-tight col-span-2">
                        <div className="text-sm-normal leading-tight">Your cash reward is waiting, go ahead and grab it now!</div>
                        </div>
                    </div>}
                    {(campaignEnded || fullyClaimed) && <div className="flex flex-col col-span-3">
                        <div className="text-sm-bold leading-tight">Join the Channel</div>
                        <div className="text-xs-normal leading-tight">Be part of the community! Share rewards, grow together, and boost your earnings effortlessly!!</div>
                    </div>}
                    <div className="flex flex-col items-center col-span-1">
                        {campaignEnded && <div onClick={handleJoin}>
                            <IconButton onClick={handleJoin}>
                                <MdOutlineGroupAdd className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sky text-sm font-semibold font-default text-center">
                                Join
                            </div>
                        </div>}
                        {fullyClaimed && <div onClick={handleJoin}>
                            <IconButton onClick={handleJoin}>
                                <MdOutlineGroupAdd className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sky text-sm font-semibold font-default text-center">
                                Join
                            </div>
                        </div>}
                        {!campaignEnded && !fullyClaimed &&
                        <div onClick={handleClaim}>
                            <IconButton onClick={handleClaim}>
                                <IoGiftOutline className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sky text-sm font-semibold font-default text-center">
                                Claim
                            </div>
                        </div>}
                    </div>
                </div> */}
                {/* <div className="grid grid-cols-4 pt-2 border-b-8 border-yellow px-2">
                    {!campaignEnded && !fullyClaimed && <div className="grid grid-cols-4 col-span-3">
                        <div className="w-32 py-1 px-4 bg-violet-950 rounded-lg flex-col justify-center items-center gap-2.5 inline-flex overflow-hidden col-span-2">
                        <div className="text-center text-yellow text-xl font-bold font-default">Cash<br/>USD {usdMistReferralPerClaim && decimals && convertWith2Decimals(usdMistReferralPerClaim, decimals)}</div>
                    </div>
                    <div className="text-base-normal flex flex-col gap-y-2 leading-tight col-span-2">
                        <div className="text-sm-normal leading-tight">Share and earn every time someone claims through your link!</div>
                        </div>
                    </div>}
                    {(campaignEnded || fullyClaimed) && <div className="flex flex-col col-span-3">
                        <div className="text-sm-bold leading-tight">Unlock More Rewards</div>
                        <div className="text-xs-normal leading-tight">Explore campaigns to claim higher rewards and earn more every day!</div>
                    </div>}
                    <div className="flex flex-col items-center col-span-1">
                        {campaignEnded && <div onClick={handleExplore}>
                            <IconButton onClick={handleShare}>
                                <IoSearchOutline className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sm-bold text-sky">Explore</div>
                        </div>}
                        {!campaignEnded && !fullyClaimed && <div onClick={handleShare}>
                            <IconButton onClick={handleShare}>
                                <IoShareSocialOutline className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sky text-sm font-semibold font-default leading-tight">Share</div>
                        </div>}
                        {fullyClaimed &&
                        <div onClick={handleExplore}>
                            <IconButton onClick={handleExplore}>
                                <IoSearchOutline className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sm-bold text-sky leading-tight">Explore</div>
                        </div>}
                    </div>
                </div> */}
            </div>
        </div>
    )
}   