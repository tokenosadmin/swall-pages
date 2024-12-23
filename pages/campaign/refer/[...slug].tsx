import { checkShareKeyExistsKV, createShareKV, fetchPost, getProfileKV } from "client";
import { getCampaignKV } from "client";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { RiInformationFill } from "react-icons/ri";
import { GetServerSideProps } from "next";
import { customAlphabet } from 'nanoid'
import { API_HOST, SHARE_HOST } from "lib/api/move";
import { useState } from "react";
import { useCampaignReferMutation } from "lib/hooks/api";
import { CAMPAIGN_POST_ROUTE } from "const";
import * as Toast from '@radix-ui/react-toast';
import { ClipboardDocumentIcon } from "@heroicons/react/24/outline";

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let campaign_post_id = slug[0]
    let campaign_post_owner = slug[1]
    let myAddress = slug[2]
    let campaign = await getCampaignKV(myAddress, campaign_post_id)
    //console.log('campaign', campaign)
    let profile = await getProfileKV(myAddress)
    return { props: { campaign: campaign, profile: profile, owner: campaign_post_owner, myAddress: myAddress } };
}


export default withZkLoginSessionRequired( ({session, campaign, profile, owner, myAddress}:
     {session: any, campaign: any, profile: any, owner: any, myAddress: any}) => {

        const {user, localSession} = session
        const [link, setLink] = useState('')
        const [shareOpen, setShareOpen] = useState(false)
        const [createRefer, setCreateRefer] = useState(false)
        const [errorMessage, setErrorMessage] = useState<any>(null);
        const [linkCopy, setLinkCopy] = useState(false)
        const {mutateAsync: createCampaignRefer, isPending: isCreating } = useCampaignReferMutation(setErrorMessage)

        const handleReferClick = async () => {
            console.log('in handle refer click')
            setCreateRefer(true)
            try {
                let originalLink = `${API_HOST}${CAMPAIGN_POST_ROUTE}/${campaign.event_id}/${campaign.owner}/${myAddress}/$${myAddress}`
                let sharedLink = ''
                let keyExists = await checkShareKeyExistsKV(myAddress, campaign.event_id)
                let shareID = ''
                if (keyExists && keyExists.length > 0) {
                    let key = keyExists[0]
                    console.log('key', key)
                    if (key) {
                        let code = key.split(':')[2]
                        sharedLink = `${SHARE_HOST}/${code}`
                        // setShareOpen(true)
                    }
                } else {
                    const nanoid = customAlphabet(
                        '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
                        6
                    )
                    shareID = nanoid()
                    sharedLink = `${SHARE_HOST}/${shareID}`
                    //let originalLink = `${API_HOST}${CHANNEL_DETAILS_ROUTE}/${channel.event_id}/${myAddress}`
                    let result = await createShareKV(myAddress, campaign.event_id, shareID, originalLink)
                    console.log('result', result)
                    
                    //setShareOpen(true)
                }
                let referResult = await createCampaignRefer({
                    multisigAddress: myAddress,
                    campaign_id: campaign.campaign_id,
                    link: sharedLink,
                    keyPair: localSession.ephemeralKeyPair
                })
                console.log('result', referResult.txDigest)
                console.log('result', referResult.referral)
                console.log('campaign', campaign)
                let referalBody = {
                    digest: referResult.txDigest,
                    campaign_id: campaign.campaign_id,
                    campaign_post_id: campaign.campaign_post_id,
                    campaign_event_id: campaign.event_id,
                    referrer: myAddress,
                    campaign_owner_reward: campaign.campaign_owner_reward_percentage,
                    referrer_reward: campaign.campaign_referral_reward_percentage,
                    code: shareID,
                    status: 'ACTIVE',
                    package_id: campaign.package_id,
                    sui_usd_price_id: campaign.sui_usd_price_id,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }
                let referal = await fetchPost('/api/refer/mutatedb', referalBody)
                let referralKVBody = {
                    myAddress: myAddress,
                    campaign_event_id: campaign.event_id,
                    referral: referal
                }
                let referralKV = await fetchPost('/api/refer/mutatekv', referralKVBody)
                console.log('result', referralKV)
                setLink(sharedLink)
                setCreateRefer(false)

            } catch (error) {
                setErrorMessage(error)
                setCreateRefer(false)
                console.log('error', error)
            }
        }

        const handleShareClick = async (link: string) => {
            console.log(link);
            let data = {
                title: 'Share Link',
                text: 'Share Link',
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
            navigator.clipboard.writeText(profile.pubkey) // Write text to clipboard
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

    return (
        <div className="bg-yellow h-screen w-full">
            <img src='/images/swall.png' className="px-2 py-4 w-1/3"/>
            <div className="flex flex-col items-center justify-center w-full mt-10">
                <div>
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
                            {/* <img src={avatar} className="w-9 h-9 rounded-full my-2"/> */}
                            <RiInformationFill className="text-violet-950 w-9 h-9"/>
                            <div className="text-purpple text-xs font-normal font-default">Join my channel for exclusive content and <br/>a fun, engaging community!</div>
                        </div>
                    </div>
                </div>
                {link.length > 0 &&
                    <div className="mt-4">
                        <div className="flex justify-between w-full">
                            <div className="flex items-center">
                                <div className="text-purpple text-xs font-bold font-default">
                                    Link
                                </div>
                            </div>
                            <div className="flex justify-end items-center">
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
                            </div>
                        </div>
                        <div className="w-full">
                            <div className="bg-white h-auto rounded-2xl flex items-center py-2 justify-center">
                                <span className="text-center text-violet-950 text-xs font-normal font-default leading-3 px-6">
                                    {link}
                                </span>
                            </div>
                        </div>
                        <div className="w-full px-12 mt-4">
                            <button onClick={() => handleShareClick(link)} className="bg-sky text-white px-4 py-2 rounded-lg w-full">
                                <span className="text-base font-extrabold font-default">Share</span>
                            </button>
                        </div>
                    </div>  
                }
                {link.length === 0 && <div onClick={handleReferClick} className="w-full px-12 mt-4">
                    <button className="bg-sky text-white px-4 py-2 rounded-lg w-full">
                        <span className="text-base font-extrabold font-default">Generate Link</span>
                    </button>
                </div>}
            </div>
        </div>
    )
})