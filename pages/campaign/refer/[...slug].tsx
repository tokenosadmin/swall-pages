import { checkShareKeyExistsKV, createShareKV, fetchPost, getProfileKV } from "client";
import { getCampaignKV } from "client";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { RiInformationFill } from "react-icons/ri";
import { GetServerSideProps } from "next";
import { customAlphabet } from 'nanoid'
import { API_HOST, SHARE_HOST } from "lib/api/move";
import { useEffect, useState } from "react";
import { useCampaignReferMutation } from "lib/hooks/api";
import { CAMPAIGN_POST_ROUTE, CAMPAIGN_REFERRAL_MUTATEDB_API_ROUTE, CAMPAIGN_REFERRAL_MUTATEKV_API_ROUTE } from "const";
import * as Toast from '@radix-ui/react-toast';
import { ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import LongPrimaryButton from "~/components/ui/long-primary-button";
import { IoHomeOutline } from "react-icons/io5";
import { IoMdTime } from "react-icons/io";
import moment from "moment";
import IconButton from "~/components/ui/icon-button";
import CampaignPostHeader from "~/components/campaign-post-header";

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let campaign_post_id = slug[0]
    let campaign_post_owner = slug[1]
    let campaign_post_previous_referral = slug[2]    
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
    let profile = await getProfileKV(myAddress)
    return { props: { campaign: campaign, profile: profile, 
        owner: campaign_post_owner, referral: campaign_post_previous_referral, myAddress: myAddress } };
}


export default withZkLoginSessionRequired( ({session, campaign, profile, myAddress, referral}:
     {session: any, campaign: any, profile: any, owner: any, myAddress: any, referral: any}) => {

        const {user, localSession} = session
        const [link, setLink] = useState('')
        const [shareOpen, setShareOpen] = useState(false)
        const [createRefer, setCreateRefer] = useState(false)
        const [errorMessage, setErrorMessage] = useState<any>(null);
        const [linkCopy, setLinkCopy] = useState(false)
        const [campaignCountdown, setCampaignCountdown] = useState({days: 0, hours: 0, minutes: 0, seconds: 0});
        const [campaignEnded, setCampaignEnded] = useState(false);
        const {mutateAsync: createCampaignRefer, isPending: isCreating } = useCampaignReferMutation(setErrorMessage)

        const handleReferClick = async () => {
            console.log('in handle refer click')
            setCreateRefer(true)
            try {
                let originalLink = `${API_HOST}${CAMPAIGN_POST_ROUTE}/${campaign.event_id}/${campaign.owner}/${myAddress}/${myAddress}`
                //let sharedLink = ''
                let keyExists = await checkShareKeyExistsKV(myAddress, campaign.event_id)
                //let shareID = ''
                if (keyExists && keyExists.length > 0) {
                    let key = keyExists[0]
                    console.log('key', key)
                    if (key) {
                        let code = key.split(':')[2]
                        let sharedLink = `${SHARE_HOST}/${code}`
                        let shareID = code 
                        let result = await createShareKV(myAddress, campaign.event_id, shareID, originalLink)
                        setLink(sharedLink)
                        setCreateRefer(false)
                        console.log('result', result)
                    }

                } else {
                    const nanoid = customAlphabet(
                        '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
                        6
                    )
                    let shareID = nanoid()
                    let sharedLink = `${SHARE_HOST}/${shareID}`

                    let referResult = await createCampaignRefer({
                        multisigAddress: myAddress,
                        campaign_id: campaign.campaign_id,
                        link: sharedLink,
                        keyPair: localSession.ephemeralKeyPair
                    })
                    let referalBody = {
                        digest: referResult.txDigest,
                        campaign_id: campaign.campaign_id,
                        campaign_post_id: campaign.campaign_post_id,
                        campaign_event_id: campaign.event_id,
                        referrer_address: myAddress,
                        campaign_owner_address: campaign.owner,
                        campaign_owner_reward_percentage: campaign.campaign_owner_reward_percentage,
                        campaign_referral_reward_percentage: campaign.campaign_referral_reward_percentage,
                        campaign_referee_reward_percentage: campaign.campaign_referee_reward_percentage,
                        code: shareID,
                        status: 'ACTIVE',
                        campaign_package_id: campaign.campaign_package_id,
                        campaign_oracle_object_id: campaign.campaign_oracle_object_id,
                        campaign_fee_object_id: campaign.campaign_fee_object_id,
                        campaign_secret_object_id: campaign.campaign_secret_object_id,
                        price_mist: campaign.price_mist,
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                    }
                    let referal = await fetchPost(`${CAMPAIGN_REFERRAL_MUTATEDB_API_ROUTE}`, referalBody)
                    let referralKVBody = {
                        myAddress: myAddress,
                        campaign_event_id: campaign.event_id,
                        referral: referal
                    }
                    let referralKV = await fetchPost(`${CAMPAIGN_REFERRAL_MUTATEKV_API_ROUTE}`, referralKVBody)
                    console.log('result', referralKV)
                    
                    let result = await createShareKV(myAddress, campaign.event_id, shareID, originalLink)
                    console.log('result', result)
                    setLink(sharedLink)
                    setCreateRefer(false)
                }

            } catch (error) {
                setErrorMessage(error)
                setCreateRefer(false)
                console.log('error', error)
            }
        }

        const handleShareClick = async (link: string) => {
            console.log(link);
            let data = {
                title: 'Campaign Refer',
                text: 'Join communities and earn rewards!',
                url: link
            }
            try {
                await navigator.share(data);
              }
              catch(e) {
                console.log('share error', e);
              }  
        }

        const handleLinkCopyClick = () => {
            navigator.clipboard.writeText(link) // Write text to clipboard
              .then(() => {
                //console.log("Text copied to clipboard:", address);
                setLinkCopy(true);
              })
              .catch(err => {
                console.error("Failed to copy text: ", err);
                setLinkCopy(false)
                // alert("Failed to copy text. Please try again.");
              });
        };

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

        const handleHome = () => {
            window.location.replace(`${CAMPAIGN_POST_ROUTE}/${campaign.event_id}/${campaign.owner}/${referral}/${myAddress}`)
        }

    return (
        <div className="bg-yellow h-screen w-full grid grid-rows-12">
            {/* <div className="row-span-1 flex justify-between items-end py-2 px-4">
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
            </div>  */}
            <div className="row-span-2">
                <CampaignPostHeader campaign={campaign} campaignCountdown={campaignCountdown} referral={referral} myAddress={myAddress}/>
            </div>
            <div className="row-span-8 w-full h-full">
                <img src={campaign.ad_image} className="w-full h-full" />
            </div>
            <div className="row-span-2 flex flex-col items-center justify-center w-full">
                {/* <div>
                    <div className="text-center text-violet-950 text-sm font-bold font-default">
                        Share this invite link with your friends and family to <br/> unlock more rewards.
                    </div>
                    <div className="rounded-3xl w-80 h-44 mt-2 border border-violet-950">
                        <div className="flex items-center justify-center border-b border-violet-950">
                            <img src='/images/swall.png' className="w-1/3 px-2 py-4"/>
                            <div className="text-purpple text-base font-semibold font-default py-3 border-l border-violet-950 px-2">
                                Unleash your creativity, earn $$$+++, and watch the funniest meme channels with SWALL!
                            </div>
                        </div>
                        <div className="flex gap-x-2 items-center justify-center mt-2">
                            <RiInformationFill className="text-violet-950 w-9 h-9"/>
                            <div className="text-purpple text-xs font-normal font-default">Join my channel for exclusive content and <br/>a fun, engaging community!</div>
                        </div>
                    </div>
                </div> */}
                {link.length > 0 &&
                    <div className="mt-4 w-full">
                        <div className="flex justify-between">
                            <div className="flex items-center px-10">
                                <div className="text-purpple text-xs font-bold font-default">
                                    Link
                                </div>
                            </div>
                            {/* <div className="flex justify-end items-center px-10">
                                <Toast.Provider swipeDirection="up">
                                    <div onClick={handleLinkCopyClick} className="text-violet-950 w-5 h-5 flex items-center">
                                        <ClipboardDocumentIcon/>
                                    </div>
                                    <Toast.Root         
                                        open={linkCopy}
                                        onOpenChange={setLinkCopy} duration={3000} className='absolute top-0 left-0 flex gap-x-2 items-center shadow-lg bg-sky text-white w-full'>
                                        <Toast.Description className='font-bold px-2 py-6 text-center w-full'>
                                            <div>Link Copied</div>
                                        </Toast.Description>
                                    </Toast.Root>
                                    <Toast.Viewport />
                                </Toast.Provider>
                            </div> */}
                        </div>
                        <div className="w-full px-8 mt-2">
                            <div className="bg-white h-auto rounded-2xl flex items-center py-2 justify-center">
                                <span className="text-center text-violet-950 text-xs font-normal font-default leading-3 px-6">
                                    {link}
                                </span>
                            </div>
                        </div>
                        <div className="mt-8 flex justify-center">
                            {/* <button onClick={() => handleShareClick(link)} className="bg-sky text-white px-4 py-2 rounded-lg w-full">
                                <span className="text-base font-extrabold font-default">Share</span>
                            </button> */}
                            <LongPrimaryButton onClick={() => handleShareClick(link)}>
                                <div className="text-white text-base font-bold font-default">Share</div>
                            </LongPrimaryButton>
                        </div>
                    </div>  
                }
                {link.length === 0 && <div onClick={handleReferClick} className="w-full flex justify-center mt-4">
                    {/* <button className="bg-sky text-white px-4 py-2 rounded-lg w-full">
                        <span className="text-base font-extrabold font-default">Generate Link</span>
                    </button> */}
                    <LongPrimaryButton onClick={handleReferClick}>  
                        <div className="text-white text-base font-bold font-default">Generate Link</div>
                    </LongPrimaryButton>
                </div>}
            </div>
        </div>)
})