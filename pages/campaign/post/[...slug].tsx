import { IoChatboxOutline } from "react-icons/io5";
import { IoGiftOutline } from "react-icons/io5";
import { IoMdTime } from "react-icons/io";
import { IoShareSocialOutline } from "react-icons/io5";
import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { GetServerSideProps } from "next";
import { useEffect } from "react";
import { useState } from "react";
import moment from "moment";
import { DEFAULT_AVATAR } from "const";
import { GiReceiveMoney } from "react-icons/gi";
import { getCampaignKV, getPostByEventId, getProfileKV, incrementTotalAdImpressions, incrementTotalClicks, incrementTotalImpressions, incrementTotalShares } from "client";
import { useRouter } from "next/router";
import ChannelPostsListItem from "components/channel-posts-list-item";
import CampaignPostItem from "components/campaign-post-item";
import IconButton from "~/components/ui/icon-button";
import IconButtonDisabled from "~/components/ui/icon-button-disabled";


export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let campaign_post_id = slug[0]
    let campaign_post_owner = slug[1]
    let campaign_post_referral = slug[2]
    let myAddress = slug[3]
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
    await incrementTotalImpressions(campaign_post_owner, campaign_post_id)
    let profile = await getProfileKV(campaign_post_owner)
    return { props: { campaign: campaign, profile: profile,
        referral: campaign_post_referral, myAddress: myAddress } };
}


export default function CampaignPostPage({campaign, profile, referral, myAddress}:
     {campaign: any, profile: any, owner: any, referral: any, myAddress: any}) {

    const [image, setImage] = useState('');
    const [caption, setCaption] = useState('');
    const [claim, setClaim] = useState(false);
    const [earn, setEarn] = useState(false);
    const [countdown, setCountdown] = useState(15);
    const [createCampaignLoading, setCreateCampaignLoading] = useState(false);
    const [post, setPost] = useState(null);
    const router = useRouter();
    const [campaignCountdown, setCampaignCountdown] = useState({days: 0, hours: 0, minutes: 0, seconds: 0});
    const [campaignEnded, setCampaignEnded] = useState(false);
    const asPath = router.asPath;

    useEffect(() => {
        //console.log('post ' + post.content)
       // let p = JSON.parse(post?.content);
        let p = {
            attach: '',
            message: '',
        }
        setImage(p.attach);
        setCaption(p.message);
    }, [campaign])

    useEffect(() => {
        async function fetchPost() {
            let post = await getPostByEventId(campaign.post_event_id)
            console.log('post', post)
            setPost(post)
        }
        fetchPost()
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
                setEarn(true);
            }
        }
    }, [countdown, claim]);

    useEffect(() => {
        const calculateCountdown = () => {
            const futureDate = moment(moment(campaign.campaign_end_date).format('YYYY-MM-DD 00:00:00'));
            //const futureDate = moment(campaign.campaign_end_date);
            //console.log(futureDate)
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
        console.log(campaign.campaign_end_date)
        if (moment().isAfter(moment(campaign.campaign_end_date))) {
            setCampaignEnded(true);
        }

        // Update every second
        const interval = setInterval(calculateCountdown, 1000);

        // Cleanup interval on component unmount
        return () => clearInterval(interval);
    }, []);

    const handleClaim = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        await incrementTotalAdImpressions(campaign.owner, campaign.event_id)
        setClaim(true)
    }

    const handleEarn = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        window.location.replace(`/campaign/claim/${campaign.event_id}/${campaign.owner}/${referral}/${myAddress}`)
    }

    const handleShare = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        await incrementTotalShares(campaign.owner, campaign.event_id)
        window.location.replace(`/campaign/refer/${campaign.event_id}/${campaign.owner}/${referral}/${myAddress}`)
    }

    const handleCTA = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        //window.location.replace(`/campaign/claim/${campaign.event_id}/${campaign.owner}/${referral}/${myAddress}`)
    }

    const handleView = async () => {
        await incrementTotalClicks(campaign.owner, campaign.event_id)
        window.location.replace(`/chat/campaign/${campaign.event_id}/${campaign.owner}/${myAddress}`)
    }


    if (claim) {
        return (
            <div className="h-screen w-full grid grid-rows-12 pb-16">
                <div className="row-span-2 flex justify-between items-end bg-yellow py-2 px-4">
                    <div className="flex justify-center items-center">
                        <img src="/images/swall.png" width={119} height={76}/>
                    </div>
                    <div className="flex items-center gap-x-2">
                        <IoMdTime className="w-6 h-6"/>
                        <div className="text-violet-950 text-sm font-semibold font-default leading-tight">
                            {campaignCountdown.days} days {campaignCountdown.hours} : {campaignCountdown.minutes} : {campaignCountdown.seconds}
                        </div>
                    </div>
                </div>
                <div className="bg-sky row-span-8"></div>
                <div className="h-1/3 border-t-4 border-yellow w-full row-span-2">
                    <div className="flex justify-between py-2 border-b-2 border-zinc-200 pr-2 pl-4">
                        <div className="text-violet-950 text-base font-normal font-default leading-tight">
                            <div className="text-violet-950 text-base font-bold font-default leading-tight">Redeem your coupon</div>
                            <div className="text-violet-950 text-sm font-normal font-default leading-tight w-72">Unlock your exclusive coupon and enjoy the benefits today!</div>
                        </div>
                        <div onClick={handleCTA} className="flex flex-col items-center">
                            {/* <div className="bg-sky w-10 h-10 rounded-full flex justify-center items-center">
                                <FaArrowUpRightFromSquare className="w-5 h-5 text-white"/>
                            </div> */}
                            <IconButton onClick={handleCTA}>
                                <FaArrowUpRightFromSquare className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sky text-sm font-semibold font-default leading-tight">Redeem</div>
                        </div>
                    </div>
                    <div className="flex justify-between py-2 border-b-8 border-yellow px-4">
                        <div className="text-violet-950 text-base font-normal font-default leading-tight">
                            <div className="text-violet-950 text-base font-bold font-default leading-tight">Almost There!</div>
                            <div className="text-violet-950 text-sm font-normal font-default leading-tight w-72">Your cash reward will be ready once the countdown finishes. Hang tight!</div>
                        </div>
                        {earn && <div onClick={handleEarn} className="flex flex-col items-center">
                            {/* <div className="bg-sky w-10 h-10 rounded-full flex justify-center items-center">
                                <GiReceiveMoney className="w-5 h-5 text-white"/>
                            </div> */}
                            <IconButton onClick={handleEarn}>
                                <GiReceiveMoney className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sky text-sm font-semibold font-default leading-tight">Earn</div>
                        </div>}
                        {!earn && <div className="flex flex-col items-center">
                            {/* <div className="flex gap-x-2"> */}
                                <IconButton onClick={() => {}}>
                                    <div className="text-white text-sm font-semibold font-default">{countdown}</div>
                                </IconButton>
                            {/* </div> */}
                        </div>}
                    </div>
                </div>
            </div>
        )
    }


    return (
        <div key={campaign.event_id} className="flex flex-col w-full mt-4">
            <div className="flex justify-between items-end bg-yellow py-2 px-4">
                <div className="flex justify-center items-center">
                    <img src="/images/swall.png" width={119} height={76}/>
                </div>
                <div className="flex items-center gap-x-2">
                    <IoMdTime className="w-6 h-6"/>
                    <div className="text-violet-950 text-sm font-semibold font-default leading-tight">
                    {campaignCountdown.days} days {campaignCountdown.hours} : {campaignCountdown.minutes} : {campaignCountdown.seconds}
                    </div>
                </div>
            </div>
            <CampaignPostItem post={post} profile={profile} owner={campaign.owner}/>
            <div className="fixed bottom-0 px-2 border-t-4 border-yellow w-full bg-white">
                <div className="text-violet-950 text-base font-bold font-default leading-tight pt-2">Join the Fun and Cash In!</div>
                <div className="flex justify-between pt-2 border-b-2 border-zinc-200">
                    <div className="text-violet-950 text-sm font-normal font-default leading-tight">
                        <div className="text-violet-950 text-sm font-bold font-default leading-tight">Catch the Hype</div>
                        <div className="text-violet-950 text-xs font-normal font-default leading-tight w-72">Check out what people are saying about the meme and jump into the buzz!</div>
                    </div>
                    <div onClick={handleView} className="flex flex-col items-center">
                        {/* <div className="bg-sky w-10 h-10 rounded-full flex justify-center items-center">
                            <IoChatboxOutline className="w-5 h-5 text-white"/>
                        </div> */}
                        <IconButton onClick={handleView}>
                            <IoChatboxOutline className="w-5 h-5 text-white"/>
                        </IconButton>
                        <div className="text-sky text-sm font-semibold font-default leading-tight">View</div>
                    </div>
                </div>
                <div className="flex justify-between pt-2 border-b-2 border-zinc-200">
                    <div className="text-violet-950 text-sm font-normal font-default leading-tight">
                        <div className="text-violet-950 text-sm font-bold font-default leading-tight">Claim Your Reward</div>
                        <div className="text-violet-950 text-xs font-normal font-default leading-tight w-72">Thanks for stopping by! Your cash reward is waiting, go ahead and grab it now!</div>
                    </div>
                    <div onClick={handleClaim} className="flex flex-col items-center">
                        {campaignEnded &&
                        <>
                            <IconButtonDisabled>
                                <IoGiftOutline className="w-5 h-5 text-white"/>
                            </IconButtonDisabled>
                            <div className="text-zinc-500 text-sm font-semibold font-default leading-tight">
                                Claim
                            </div>
                        </>}
                        {!campaignEnded && 
                        <>
                            <IconButton onClick={handleClaim}>
                                <IoGiftOutline className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sky text-sm font-semibold font-default leading-tight">
                                Claim
                            </div>
                        </>}
                    </div>
                </div>
                <div className="flex justify-between pt-2 border-b-8 border-yellow">
                    <div className="text-violet-950 text-sm font-normal font-default leading-tight">
                        <div className="text-violet-950 text-sm font-bold font-default leading-tight">Share & Multiply</div>
                        <div className="text-violet-950 text-xs font-normal font-default leading-tight w-72">Share your unique link with friends and watch the earnings grow as they claim their rewards!</div>
                    </div>
                    <div onClick={handleShare} className="flex flex-col items-center">
                        {campaignEnded && <>
                            <IconButtonDisabled>
                                <IoShareSocialOutline className="w-5 h-5 text-white"/>
                            </IconButtonDisabled>
                            <div className="text-zinc-500 text-sm font-semibold font-default leading-tight">Share</div>
                        </>}
                        {!campaignEnded && <>
                            <IconButton onClick={handleShare}>
                                <IoShareSocialOutline className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sky text-sm font-semibold font-default leading-tight">Share</div>
                        </>}
                    </div>
                </div>
            </div>
        </div>
    )
}   