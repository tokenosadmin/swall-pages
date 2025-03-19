import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import { getCampaignKV, getChannelByEventId, getChannelKV, getPostByEventId, getProfileKV } from "client";
import { useEffect, useState } from "react";
import Loading from "components/loading";
import moment from "moment";
import { IoMdTime } from "react-icons/io";
import ReplyMessagesList from "components/reply-message-list";
import { FaArrowRightToBracket } from "react-icons/fa6";
import { CHANNEL_DETAILS_ROUTE, POST_CHANNEL_ROUTE, POST_DETAILS_ROUTE } from "const";
import IconButton from "~/components/ui/icon-button";
import CampaignPostHeader from "~/components/campaign-post-header";
import { ScrollArea } from "~/components/ui/scroll-area";

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };

    let campaign_event_id = slug[0]
    let owner = slug[1]
    let referral = slug[2] 
    let myAddress = slug[3]
    let campaign = await getCampaignKV(owner, campaign_event_id)
    if (!campaign) {
        return { 
            redirect: {
                destination: '/campaignNotFound',
                permanent: false,
            }, 
        }
    }
    let myProfile = await getProfileKV(myAddress)
    return { props: { owner: owner, campaign: campaign, myAddress: myAddress, myProfile: myProfile, referral } };
}



export default function CampaignChatPage({campaign, myAddress, myProfile, referral } 
    : {campaign: any, myAddress: any, myProfile: any, referral: any }) {

        const [loading, setLoading] = useState<boolean>(true)
        const [channel, setChannel] = useState<any>(null)
        const [post, setPost] = useState<any>(null)
        //const [campaignEnded, setCampaignEnded] = useState(false);
        const [campaignCountdown, setCampaignCountdown] = useState<any>({
            days: 0,
            hours: 0,
            minutes: 0,
            seconds: 0
        })
        
        useEffect(() => {
            const getData = async () => {
                try {   
                    let post = await getPostByEventId(campaign.post_event_id)
                    if (post) {
                        setPost(post)
                    }
                    let channel = await getChannelByEventId(campaign.channel_event_id)
                    if (channel) {
                        setChannel(channel)
                    }
                } catch (error) {
                    console.log('error in getData ' + error)
                }
            }
            getData()
            setLoading(false)
        }, [campaign])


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

        if (loading) {
            return <Loading text="Loading..."/>
        }
        
        return (
            <div className="w-screen h-screen flex flex-col bg-yellow">
                {/* <div className="row-span-1 flex justify-between items-end bg-white px-4 py-2">
                    <div className="flex justify-center items-center">
                        <img src="/images/swall.png" width={119} height={76}/>
                    </div>
                    <div className="flex items-center gap-x-2">
                        <IoMdTime className="w-6 h-6"/>
                        <div className="text-violet-950 text-sm font-semibold font-default leading-tight">
                            {campaignCountdown.days} days {campaignCountdown.hours} : {campaignCountdown.minutes} : {campaignCountdown.seconds}
                        </div>
                    </div>
                </div> */}
                <CampaignPostHeader campaign={campaign} campaignCountdown={campaignCountdown} referral={referral} myAddress={myAddress}/>   
                {/* <div className="flex-1 bg-white"> */}
                    <ScrollArea className="bg-white h-screen pb-16">
                        <ReplyMessagesList post={post} myProfile={myProfile}/>
                    </ScrollArea>
                {/* </div> */}
                <div className="w-full fixed bottom-0 bg-yellow">
                    <div className="grid grid-cols-4 py-2 border-b-8 border-yellow px-4">
                        <div className="text-base-normal flex flex-col gap-y-2 leading-tight col-span-3">
                            <div className="text-base-bold leading-tight">Join the Channel</div>
                            <div className="text-sm-normal leading-tight">Log in to join the community, chat, share rewards, and grow your earnings!</div>
                        </div>
                        <div onClick={() => window.location.replace(`${CHANNEL_DETAILS_ROUTE}/${channel?.event_id}/${channel?.owner}/${myAddress}`)} className="flex flex-col items-center col-span-1 hover:cursor-pointer">
                            <IconButton onClick={() => window.location.replace(`${CHANNEL_DETAILS_ROUTE}/${channel?.event_id}/${channel?.owner}/${myAddress}`)}>
                                <FaArrowRightToBracket className="w-5 h-5 text-white"/>
                            </IconButton>
                            <div className="text-sky text-sm-bold leading-tight">Join</div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }