import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import { getCampaignKV, getChannelKV, getPostByEventId } from "client";
import { useEffect, useState } from "react";
import Loading from "components/loading";
import moment from "moment";
import { IoMdTime } from "react-icons/io";
import ReplyMessagesList from "components/reply-message-list";
import ReplyMessageInput from "components/reply-message-input";
import { IoShareSocialOutline } from "react-icons/io5";
import { FaArrowRightToBracket } from "react-icons/fa6";

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };

    let campaign_event_id = slug[0]
    let owner = slug[1]
    let myAddress = slug[2]
    let campaign = await getCampaignKV(owner, campaign_event_id)
    if (!campaign) {
        return { 
            redirect: {
                destination: '/campaignNotFound',
                permanent: false,
            }, 
        }
    }
    let channel = await getChannelKV(owner, campaign.channel_event_id)
    return { props: { owner: owner, campaign: campaign, myAddress: myAddress, channel: channel } };
}


export default withZkLoginSessionRequired(
    ({session, campaign, myAddress, channel, owner }
        : {session: any, nostr: any, campaign: any, myAddress: any, channel: any, owner: any}) => {

        const { user } = session
        const [multisigAddress, setMultisigAddress] = useState<string>('')
        const [myProfile, setMyProfile] = useState<any>(null)
        const [loading, setLoading] = useState<boolean>(true)
        const [nostr, setNostr] = useState<any>(null)
        const [post, setPost] = useState<any>(null)
        const [isCreator, setIsCreator] = useState<boolean>(false)
        const [isLicenseHolder, setIsLicenseHolder] = useState<boolean>(false)
        const [isMember, setIsMember] = useState<boolean>(false)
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
                } catch (error) {
                    console.log('error in getData ' + error)
                }
            }
            getData()
            setLoading(false)
        }, [user.wallet])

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
            // Update every second
            const interval = setInterval(calculateCountdown, 1000);
    
            // Cleanup interval on component unmount
            return () => clearInterval(interval);
        }, []);

        if (loading) {
            return <Loading text="Loading..."/>
        }
        
        return (
            <div className="w-screen h-screen grid grid-rows-10 pb-6">
                <div className="row-span-1 flex justify-between items-end bg-white px-4 py-2">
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
                <div className="row-span-8 bg-sky overflow-scroll"></div>
                {/* <ReplyMessagesList post={post} myProfile={myProfile}/> */}
                {!isCreator && isMember && isLicenseHolder && 
                    <div className="w-screen fixed bottom-0 px-2 bg-white">
                        <ReplyMessageInput post={post} channel={channel} multisigAddress={multisigAddress} owner={owner} myProfile={myProfile} user={user} nostr={nostr}/>
                    </div>}
                {isCreator && <div className="w-screen fixed bottom-0 px-2 bg-white">
                    <ReplyMessageInput post={post} channel={channel} multisigAddress={multisigAddress} owner={owner} myProfile={myProfile} user={user} nostr={nostr}/>
                </div>}
                <div className="border-t-4 border-yellow w-full row-span-1">
                    <div className="flex justify-between py-2 border-b-8 border-yellow px-4">
                        <div className="text-violet-950 text-base font-normal font-default leading-tight">
                            <div className="text-violet-950 text-base font-bold font-default leading-tight">Unlock More Rewards</div>
                            <div className="text-violet-950 text-sm font-normal font-default leading-tight w-72">Access exclusive rewards, connect with the community, and explore latest content.</div>
                        </div>
                        <div className="flex flex-col items-center">
                            <div className="bg-sky w-10 h-10 rounded-full flex justify-center items-center">
                                <FaArrowRightToBracket className="w-5 h-5 text-white"/>
                            </div>
                            <div className="text-sky text-sm font-semibold font-default leading-tight">Join</div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }
)