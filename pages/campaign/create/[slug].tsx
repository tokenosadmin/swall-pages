import Loading from "components/loading"
import Joi from "joi";
import { ArrowLeftIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import * as Accordion from "@radix-ui/react-accordion";
import { CAMPAIGN_CONFIRM_ROUTE, CAMPAIGN_MARKETPLACE_ROUTE, CAMPAIGN_MUTATEDB_API_ROUTE, CAMPAIGN_MUTATEKV_API_ROUTE, 
    CAMPAIGN_MY_CAMPAIGNS_ROUTE, CAMPAIGN_POST_ROUTE, CAMPAIGN_REFERRAL_MUTATEDB_API_ROUTE, 
    CAMPAIGN_REFERRAL_MUTATEKV_API_ROUTE, CAMPAIGN_STATS_MUTATEKV_API_ROUTE, CAMPAIGN_TOPUP_MUTATEDB_API_ROUTE, 
    CHANNEL_GET_ALL_API_ROUTE, NETWORK_FEE_PERCENT, SUI_MIST } from "const";
import CampaignInformation from "components/campaign-information";
import { useEffect, useState } from "react";
import { Moment } from "moment";
import moment from "moment";
import CampaignPostSelection from "components/campaign-post-selection";
import CampaignAttentionCreation from "~/components/campaign-attention-creation";
import CampaignBudget from "components/campaign-budget";
import { GetServerSideProps } from "next";
import CreateCampaignDrawer from "components/create-campaign-drawer";
import { sui } from "lib/api/shinami";
import { supported, create, get } from "@github/webauthn-json";
import { API_HOST, RPID, CAMPAIGN_ORACLE_OBJECT_ID, SHARE_HOST, CAMPAIGN_FEE_OBJECT_ID, SWALL_COINS_PACKAGE_ID, CAMPAIGN_ORACLE_CAP_OBJECT_ID, SWALL_CAMPAGIN_PACKAGE_ID } from "lib/api/move";
import { useCampaignMutation } from "lib/hooks/api";
import { ravenAtom } from "atoms";
import { useAtom } from "jotai";
import { Kind } from "nostr-tools";
import { customAlphabet } from 'nanoid'
import { createShareKV, fetchPost } from "client";
import axios from "axios";
import { truncate } from "utils/truncate";
import ShortPrimaryButton from "~/components/ui/short-primary-button";
import ShortSecondaryButton from "~/components/ui/short-secondary-button";
import BottomNav from "~/components/nav/BottomNav";


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    let myAddress = slug
    return { props: { myAddress } };
}

export default withZkLoginSessionRequired(({session, myAddress} 
    : {session: any, myAddress: string }) => {

        const {user, localSession} = session

        const [campaignName, setCampaignName] = useState('');
        const [country, setCountry] = useState<any>(null);
        const [campaignEndDate, setCampaignEndDate] = useState<Moment | null>(null);
        const [post, setPost] = useState<any>(null);
        const [channel, setChannel] = useState<any>(null);
        const [channels, setChannels] = useState<any[]>([])
        const [posts, setPosts] = useState<any[]>([])
        const [adCreation, setAdCreation] = useState<boolean>(true);
        //const [image, setImage] = useState<any>(null);
        const [banner, setBanner] = useState<any>(null);
        const [CTAHeader, setCTAHeader] = useState<string>('');
        const [CTADescription, setCTADescription] = useState<string>('');
        const [CTAButton, setCTAButton] = useState<string>('');
        const [destinationURL, setDestinationURL] = useState<string>('');
        const [budget, setBudget] = useState<number>();
        const [refereeTarget, setRefereeTarget] = useState<number>();
        const [campaignOwnerReward, setCampaignOwnerReward] = useState<number>();
        const [referrerReward, setReferrerReward] = useState<number>();
        const [error, setError] = useState<any>(null);
        const [isOpen, setIsOpen] = useState<boolean>(false);
        const [inbalance, setInbalance] = useState<boolean>(false);
        const [errorMessage, setErrorMessage] = useState<any>(null);
        const [challenge, setChallenge] = useState("");
        const [createCampaignLoading, setCreateCampaignLoading] = useState(false)
        const [raven] = useAtom(ravenAtom);
        const {mutateAsync: createCampaign, isPending: isCreating } = useCampaignMutation(setErrorMessage)
        const [paymentTokenMist, setPaymentTokenMist] = useState<number>(0)
        const [coinType, setCoinType] = useState<string>(`${SWALL_COINS_PACKAGE_ID}::sui_coin::SUI_COIN`)
        const [coinName, setCoinName] = useState<string>("")
        const [decimals, setDecimals] = useState<number>(0)
        const [tokenUSDPriceMist, setTokenUSDPriceMist] = useState<number>(0)

        useEffect(() => {
            const getData = async () => {
            //    let coinMetadata = await sui.getCoinMetadata({coinType: coinType})
                let coinData = await fetchPost("/api/coin/getkv", {
                    typeName: coinType
                })
                if (!coinData) {
                    throw new Error('Coin data not found')
                }
                console.log('coinMetadata', coinData)
                setDecimals(coinData.decimals || 0)
                setCoinName(coinData.name || "")
            }
            getData()
        }, [coinType])

        useEffect(() => {
            axios.post(CHANNEL_GET_ALL_API_ROUTE, {
                myAddress: myAddress
            })
            .then(response => {
               // console.log('in useEffect ', response.data);
                let data = response.data.data;
                if (data && data.length > 0) {
                    let items: any[] = [];
                    data.forEach((item: any) => {
                        item.label = item.channel_name;
                        item.code = item.channel_id;
                        items.push(item);
                    });
                    setChannels(items);
                } else {
                    console.log('get channels ', response.data);
                    setChannels([])
                }
            })
            .catch(error => {
                console.error('Error fetching posts:', error);
            });
        }, []);
    
        useEffect(() => {
            axios.post('/api/post/getAllByAddressAndChannel', {
                owner: myAddress,
                channel_event_id: channel?.event_id
            })
            .then(response => {
                //console.log('in useEffect ', response.data);
                let data = response.data;
                let items: any[] = [];
                if (data && data.length > 0) {
                    data.forEach((item: any) => {
                        JSON.parse(item.content, (key, value) => {
                           //console.log('key ', key, ' value ', value)
                            if (key === 'message') {
                                item.label = value ? truncate(value, 40) : 'No message';
                            }
                        })
                        item.code = item.event_id;
                        items.push(item);
                    });
                    setPosts(items);
                } else {
                    setPosts([])
                }
            })
            .catch(error => {
                console.error('Error fetching posts:', error);
            });
        }, [channel]);

        const resetError = () => {
            setError('');
            setErrorMessage('');
        }

        const handleBudgetChange = (value: any) => {    
            setBudget(value);
        }

        const handleRefereeTargetChange = (value: any) => {
            setRefereeTarget(value);
        }   

        const handleCampaignOwnerRewardChange = (value: any) => {
            setCampaignOwnerReward(value);
        }

        const handleReferrerRewardChange = (value: any) => {
            setReferrerReward(value);
        }

        // const handleImageChange = (value: any) => {
        //     //console.log('in handleImageChange', value);
        //     setImage(value);
        // }

        const handleCTAHeaderChange = (value: any) => {
            setCTAHeader(value);
        }

        const handleCTADescriptionChange = (value: any) => {
            setCTADescription(value);
        }

        const handleCTAButtonChange = (value: any) => {
            setCTAButton(value);
        }

        const handleDestinationURLChange = (value: any) => {
            setDestinationURL(value);
        }

        const handlePostChange = (value: any) => {
            console.log('in handlePostChange campaign create', value);
            setPost(value);
        }

        const handleChannelChange = (value: any) => {
            console.log('in handleChannelChange campaign create', value);
            setChannel(value);
        }

        const handleCampaignNameChange = (value: string) => {
            setCampaignName(value);
        }

        const handleCountryChange = (value: any) => {
           // console.log('in handleCountryChange', JSON.stringify(value));
            setCountry(value);
        }

        const handleInBalanceChange = (value: boolean) => {
            setInbalance(value);
        }

        const handleCoinTypeChange = (value: string) => {
            setCoinType(value);
        }

        const handleTokenUSDPriceMistChange = (value: number) => {
            setTokenUSDPriceMist(value);
        }

        const handlePaymentTokenMistChange = (value: number) => {
            setPaymentTokenMist(value);
        }

        

        const onSubmit = async () => {
            resetError()
            setInbalance(false)
            //console.log('in onSubmit', JSON.stringify(channel));
            const scheme = Joi.object({
                campaignName: Joi.string().required().messages({
                    'any.required': 'campaign name any in Step 1 is required',
                    'string.empty': 'campaign name in Step 1 is required'
                }),
                campaignEndDate: Joi.any().custom((value, helpers) => {
                    if (!moment.isMoment(value) || !value.isValid()) {
                        return helpers.error('any.invalid');
                    }
                    if (value.isBefore(moment())) {
                        return helpers.error('any.before');
                    }
                    if (value == null) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'Campaign end date in Step 1 is required',
                    'any.invalid': 'Campaign end date in Step 1 must be a valid date',
                    'any.before': 'Campaign end date in Step 1 must be after today',
                    'any.empty': 'Campaign end date in Step 1 cannot be empty'
                }),
                post: Joi.any().custom((value, helpers) => {
                    if (value == null) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'post in Step 2 is required',
                    'any.empty': 'post in Step 2 is required'
                }),
                channel: Joi.any().custom((value, helpers) => {
                    if (value == null) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'channel in Step 2 is required',
                    'any.empty': 'channel in Step 2 is required'
                }),
                banner: Joi.any().custom((value, helpers) => {
                   // console.log('in image', value);
                    if (adCreation &&value == null) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'image in Step 3 is required',
                    'any.empty': 'image in Step 3 is required'
                }),
                CTAHeader: Joi.any().custom((value, helpers) => {
                    if (adCreation && value.length == 0) {
                        return helpers.error('any.required');
                    }
                    if (value.length > 30) {
                        return helpers.error('any.invalid');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'CTA header in Step 3 is required',
                    'any.empty': 'CTA header in Step 3 is required',
                    'any.invalid': 'CTA header in Step 3 must be less than 30 characters'
                }),
                CTADescription: Joi.any().custom((value, helpers) => {
                    if (adCreation && value.length == 0) {
                        return helpers.error('any.required');
                    }
                    if (value.length > 90) {
                        return helpers.error('any.invalid');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'CTA description in Step 3 is required',
                    'any.empty': 'CTA description in Step 3 is required',
                    'any.invalid': 'CTA description in Step 3 must be less than 90 characters'
                }),
                CTAButton: Joi.any().custom((value, helpers) => {
                    if (adCreation && value == null) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'CTA button in Step 3 is required',
                    'any.empty': 'CTA button in Step 3 is required'
                }),
                destinationURL: Joi.any().custom((value, helpers) => {
                    if (adCreation && value.length == 0) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'destination URL in Step 3 is required',
                    'any.empty': 'destination URL in Step 3 is required'
                }),
                budget: Joi.any().custom((value, helpers) => {
                    console.log('in budget', !Number.isInteger(Number(value)));
                    if (!Number.isInteger(Number(value)) || Number(value) <= 0) {
                        return helpers.error('any.invalid');
                    }
                    if (Number(value) == -1) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'budget in Step 4 is required',
                    'any.invalid': 'budget in Step 4 must be a positive integer'
                }),
                refereeTarget: Joi.any().custom((value, helpers) => {
                    if (!Number.isInteger(Number(value)) || Number(value) <= 0) {
                        return helpers.error('any.invalid');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'referee target in Step 4 is required',
                    'any.invalid': 'referee target in Step 4 must be a positive integer'
                }),
                campaignOwnerReward: Joi.any().custom((value, helpers) => {
                    console.log('in campaignOwnerReward', (Number(campaignOwnerReward) + Number(referrerReward)));
                    if (!Number.isInteger(Number(value)) || Number(value) < 0) {
                        return helpers.error('any.invalid');
                    }
                    if (Number(value) + Number(referrerReward) > 100) {
                        return helpers.error('any.outrange');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'campaign owner reward in Step 4 is required',
                    'any.invalid': 'campaign owner reward in Step 4 must be a positive integer',
                    'any.outrange': 'campaign owner reward in Step 4 must be less than 100'
                }),
                referrerReward: Joi.any().custom((value, helpers) => {
                    console.log('in referrerReward', Number(campaignOwnerReward) + Number(value));
                    if (!Number.isInteger(Number(value)) || Number(value) < 0) {
                        return helpers.error('any.invalid');
                    }
                    if (Number(campaignOwnerReward) + Number(value) > 100) {
                        return helpers.error('any.outrange');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'referrer reward in Step 4 is required',
                    'any.invalid': 'referrer reward in Step 4 must be a positive integer',
                    'any.outrange': 'referrer reward + campaign owner reward in Step 4 must be less than 100'
                }),
            })

            const metadata = {campaignName, campaignEndDate, post, channel, 
                banner, CTAHeader, CTADescription, CTAButton, destinationURL, budget, refereeTarget, 
                campaignOwnerReward, referrerReward}
            const validation = scheme.validate(metadata);
            let balance_mist = await sui.getBalance({owner: myAddress, coinType: coinType})
            let balance = parseInt(balance_mist.totalBalance)
            //let amount = Math.floor((Number(budget) + Number(budget! * NETWORK_FEE_PERCENT / 100)) / tokenUSDPriceMist * paymentTokenMist * 100) / 100
            // console.log('required balance', paymentTokenMist)
            // if (balance < paymentTokenMist) {
            //     console.log('in balance', balance)
            //     setInbalance(true)
            //     return;
            // }
            
            if (validation.error) {
                setError(validation.error.details[0].path[0].toString() || '');
                setErrorMessage(validation.error.details[0].message);
                return;
            }

            setIsOpen(true);
        }

        const handleCampaignEndDateChange = (value: Moment | null) => {
            console.log('in handleCampaignEndDateChange', moment(value).format('MM/DD/YYYY'));
            setCampaignEndDate(value);
        }

        const handleAdCreationChange = (value: boolean) => {
            console.log('in handleAdCreationChange', value);
            setAdCreation(value);
        }

        const handleBannerChange = (value: any) => {
            console.log('in handleBannerChange', value);
            setBanner(value);
        }

        const handleConfirmCancel = () => {
            setIsOpen(false);
        }

        const onConfirm = async () => {
            let balance_mist = await sui.getBalance({owner: myAddress, coinType: coinType})
            let balance = parseInt(balance_mist.totalBalance)
            //let amount = Math.floor((Number(budget) + Number(budget! * NETWORK_FEE_PERCENT / 100)) / tokenUSDPriceMist * paymentTokenMist * 100) / 100
            console.log('required balance', paymentTokenMist)
            if (balance < paymentTokenMist) {
                console.log('in balance', balance)
                setInbalance(true)
                return 
            }
            //setIsOpen(false);
            const credential = await get({
                publicKey: {
                  challenge,
                  timeout: 6000,
                  userVerification: "required",
                  rpId: RPID,
                },
            });
            const verifyRes = await fetch("/api/passkey/verify", {
                method: "POST",
                body: JSON.stringify({ credential }),
                headers: {
                  "Content-Type": "application/json",
                },
            });
            if (verifyRes.ok) {
                setCreateCampaignLoading(true)
                // let adBanner = ''
                // if (adCreation) {
                //     const file = image[0].file;
                //     let uploaded = await fetch('/api/upload', {
                //         method: 'POST',
                //         headers: { 'content-type': file?.type || 'application/octet-stream' },
                //         body: file,
                //     })
                //     let result = await uploaded.json()
                //     setAdImage(result.url)
                //     adBanner = result.url
                // }
                //let originalLink = `${API_HOST}${CAMPAIGN_POST_ROUTE}/${campaign.event_id}/${campaign.owner}/${myAddress}/$${myAddress}`
                const nanoid = customAlphabet(
                    '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
                    6
                )
                let shareID = nanoid()
                let sharedLink = `${SHARE_HOST}/${shareID}`
                    //let originalLink = `${API_HOST}${CHANNEL_DETAILS_ROUTE}/${channel.event_id}/${myAddress}`
                    //let result = await createShareKV(myAddress, campaign.event_id, shareID, originalLink)
                   // console.log('result', result)

                //console.log('target_referees', refereeTarget)
                let tx = await createCampaign({
                    typeName: coinType,
                    multisigAddress: myAddress,
                    budget: budget!.toString(),
                    coin_count: balance_mist.coinObjectCount.toString(),
                    paymentTokenMist: paymentTokenMist.toString(),
                    name: campaignName,
                    post_id: post?.event_id || '',
                    channel_id: channel?.event_id || '',
                    ad_banner: banner,
                    cta_header: CTAHeader,
                    cta_description: CTADescription,
                    cta_action: CTAButton,
                    destination_url: destinationURL,
                    campaign_owner_reward_percentage: campaignOwnerReward!.toString(),
                    campaign_referral_reward_percentage: referrerReward!.toString(),
                    campaign_end_date: campaignEndDate?.valueOf().toString() || moment().valueOf().toString(),
                    campaign_start_date: moment().valueOf().toString(),
                    no_of_target_referees: refereeTarget!.toString(),
                    campaign_referee_reward_percentage: campaignOwnerReward!.toString(),
                    link: sharedLink,
                    keyPair: localSession.ephemeralKeyPair,
                })
                // console.log('in create campaign tx', tx)
                let campaignEventTags = []
                campaignEventTags.push(['tx_hash', tx.txDigest])
                campaignEventTags.push(['campaign_id', tx.campaign.campaign_id])
                campaignEventTags.push(['owner', myAddress])
                campaignEventTags.push(['campaign_post_id', tx.campaign.campaign_post_id])
                let campaignEvent = await raven!.createOnChainEvent(Kind.Text, campaignName, campaignEventTags)
                // let campaignCreatedData = tx.campaign
                let campaignBody = {
                    digest: tx.txDigest,
                    owner: myAddress,
                    pubkey: campaignEvent.pubkey,
                    event_id : campaignEvent.id || '',
                    current_address: user.wallet,
                    campaign_name: campaignName,
                    campaign_end_date: campaignEndDate || '',
                    campaign_start_date: new Date(),
                    post_event_id: post?.event_id || '',
                    channel_event_id: channel?.event_id || '',
                    ad_image: banner,
                    cta_header: CTAHeader,
                    cta_description: CTADescription,
                    cta_button: CTAButton,
                    destination_url: destinationURL,
                    budget_usd: budget,
                    budget_token_mist: tx.campaign.budget_token_mist,
                    price_token_mist: tokenUSDPriceMist.toString(),
                    token_mist_value_per_claim: Math.floor(Number(paymentTokenMist) / Number(refereeTarget)).toString(),
                    payment_token_type: coinType,
                    number_of_target_referees: refereeTarget,
                    campaign_owner_reward_percentage: campaignOwnerReward,
                    campaign_referral_reward_percentage: referrerReward,
                    campaign_referee_reward_percentage: campaignOwnerReward,
                    campaign_post_id: tx.campaign.campaign_post_id,
                    campaign_id: tx.campaign.campaign_id,
                    campaign_package_id: SWALL_CAMPAGIN_PACKAGE_ID,
                    campaign_oracle_id: CAMPAIGN_ORACLE_OBJECT_ID,
                    campaign_fee_id: CAMPAIGN_FEE_OBJECT_ID,
                    campaign_oracle_cap_id: CAMPAIGN_ORACLE_CAP_OBJECT_ID,
                    status: 'UNLISTED',
                    created_at: new Date(),
                    updated_at: new Date()
                }
                let campaignDbRes = await fetchPost(`${API_HOST}${CAMPAIGN_MUTATEDB_API_ROUTE}`, campaignBody)
                let campaignKVBody = {
                    campaign: campaignDbRes,
                    myAddress: myAddress,
                    event_id: campaignEvent.id,
                }
                let campaignKVRes = await fetchPost(`${API_HOST}${CAMPAIGN_MUTATEKV_API_ROUTE}`, campaignKVBody)
                console.log('in campaignKVRes', campaignKVRes)
                let statsKVBody = {
                    owner: myAddress,
                    campaign_event_id: campaignEvent.id,
                }
                let statsKVRes = await fetchPost(`${API_HOST}${CAMPAIGN_STATS_MUTATEKV_API_ROUTE}`, statsKVBody)
                console.log('in statsKVRes', statsKVRes)
                let originalLink = `${API_HOST}${CAMPAIGN_POST_ROUTE}/${campaignEvent.id}/${myAddress}/${myAddress}/$${myAddress}`

                // TODO save into campaign_referrals table
                let referralBody = {
                    digest: tx.txDigest,
                    campaign_id: tx.campaign.campaign_id,
                    campaign_post_id: tx.campaign.campaign_post_id,
                    campaign_event_id: campaignEvent.id,
                    referrer_address: myAddress,
                    campaign_owner_address: myAddress,
                    campaign_owner_reward_percentage: campaignOwnerReward,
                    campaign_referral_reward_percentage: referrerReward,
                    campaign_referee_reward_percentage: 100 - campaignOwnerReward! - referrerReward!,
                    code: shareID,
                    status: 'ACTIVE',
                    campaign_package_id: SWALL_CAMPAGIN_PACKAGE_ID,
                    campaign_oracle_id: CAMPAIGN_ORACLE_OBJECT_ID,
                    campaign_fee_id: CAMPAIGN_FEE_OBJECT_ID,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }

                let referralRes = await fetchPost(`${API_HOST}${CAMPAIGN_REFERRAL_MUTATEDB_API_ROUTE}`, referralBody)
                console.log('in referralRes', referralRes)

                let referralKVBody = {
                    myAddress: myAddress,
                    campaign_event_id: campaignEvent.id,
                    referral: referralBody
                }
                let referralKVRes = await fetchPost(`${API_HOST}${CAMPAIGN_REFERRAL_MUTATEKV_API_ROUTE}`, referralKVBody)
                console.log('in referralKVRes', referralKVRes)

                let topUpBody = {
                    digest: tx.txDigest,
                    campaign_id: tx.campaign.campaign_id,
                    campaign_event_id: campaignEvent.id,
                    campaign_package_id: SWALL_CAMPAGIN_PACKAGE_ID,
                    campaign_oracle_id: CAMPAIGN_ORACLE_OBJECT_ID,
                    coin_metadata_id: '',
                    topup_amount_usd: budget,
                    token_mist_value_per_claim: Math.floor(Number(paymentTokenMist) / Number(refereeTarget)).toString(),
                    topup_amount_token_mist: paymentTokenMist.toString(),
                    price_token_mist: tokenUSDPriceMist.toString(),
                    remaining_amount_token_mist: paymentTokenMist.toString(),
                    payment_token_type: coinType,
                    sender_address: myAddress,
                    current_address: user.wallet,
                    timestamp_ms: tx.topup.timestamp_ms,
                    no_of_target_referees: refereeTarget,
                    status: 'ACTIVE',
                    campaign_fee_id: CAMPAIGN_FEE_OBJECT_ID,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }
                let topUpRes = await fetchPost(`${API_HOST}${CAMPAIGN_TOPUP_MUTATEDB_API_ROUTE}`, topUpBody)
                console.log('in topUpRes', topUpRes)
                
                let result = await createShareKV(myAddress, campaignEvent.id, shareID, originalLink)
                console.log('result', result)
                window.location.replace(`${CAMPAIGN_CONFIRM_ROUTE}/${campaignEvent.id}/${myAddress}/${myAddress}?coinType=${coinType}`)
            } else {
                setCreateCampaignLoading(false)
                //setErrorMessage('Failed to create campaign')
            }
        }

        if (createCampaignLoading) {
            return <Loading text="Creating Campaign..." />
        }

        return (
            <div className="w-screen h-auto">
                <div className="grid grid-cols-4 p-2">
                    <div onClick={() => window.location.replace(`${CAMPAIGN_MARKETPLACE_ROUTE}/${myAddress}`)} 
                    className="text-sky w-5 h-5 col-span-1">
                        <ArrowLeftIcon/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-tight col-span-2">
                        <div className="flex justify-center">
                            Create Campaign
                        </div>
                    </div>
                </div>
                <div className="text-base font-bold text-violet-950 px-2 mt-2 font-default">Launch Your Campaign</div>
                <div className="text-violet-950 font-default font-normal p-2 text-sm">
                    <div className="pb-2">
                    Set up your campaign and start reaching your audience. Fill in the details below to create, 
                    manage, and track your campaign with real-time updates.
                    </div>
                </div>
                <Accordion.Root type="single" collapsible defaultValue="item-1">
                    <Accordion.Item value="item-1">
                        <Accordion.Header className="">
                            <Accordion.Trigger className="group w-full px-4">
                                <div className="flex py-4 px-2 justify-between items-center border-t border-violet-950 group-data-[state=closed]:bg-zinc-500/20">
                                    <div className="text-violet-950 font-default font-bold text-sm">
                                        Step 1: Campaign Information
                                    </div>
                                    <div className="text-violet-950 w-5 h-5 font-bold">
                                        <ChevronDownIcon
                                            className="text-violet10 transition-transform duration-200 ease-[cubic-bezier(0.87,_0,_0.13,_1)] group-data-[state=open]:rotate-180"
                                            aria-hidden
                                        />
                                    </div>
                                </div>
                            </Accordion.Trigger>
                        </Accordion.Header>
                        <Accordion.Content className="px-4">
                            <CampaignInformation campaignName={campaignName} onCampaignNameChange={handleCampaignNameChange} 
                            country={country} onCountryChange={handleCountryChange}
                            campaignEndDate={campaignEndDate} onCampaignEndDateChange={handleCampaignEndDateChange} />
                        </Accordion.Content>
                    </Accordion.Item>
                    <Accordion.Item value="item-2">
                        <Accordion.Header className="">
                            <Accordion.Trigger className="group w-full px-4">
                                <div className="flex py-4 px-2 justify-between items-center border-t border-violet-950 group-data-[state=closed]:bg-zinc-500/20">
                                    <div className="text-violet-950 font-default font-bold text-sm">
                                        Step 2: Post Selection
                                    </div>
                                    <div className="text-violet-950 w-5 h-5 font-bold">
                                        <ChevronDownIcon
                                            className="text-violet10 transition-transform duration-200 ease-[cubic-bezier(0.87,_0,_0.13,_1)] group-data-[state=open]:rotate-180"
                                            aria-hidden
                                        />
                                    </div>
                                </div>
                            </Accordion.Trigger>
                        </Accordion.Header>
                        <Accordion.Content className="px-4">
                            <CampaignPostSelection post={post} onPostChange={handlePostChange} 
                            channel={channel} onChannelChange={handleChannelChange} myAddress={myAddress}
                            channels={channels} posts={posts}/>
                        </Accordion.Content>
                    </Accordion.Item>
                    <Accordion.Item value="item-3">
                        <Accordion.Header className="">
                            <Accordion.Trigger className="group w-full px-4">
                                <div className="flex py-4 px-2 justify-between items-center border-t border-violet-950 group-data-[state=closed]:bg-zinc-500/20">
                                    <div className="text-violet-950 font-default font-bold text-sm">
                                        Step 3: Banner Creation
                                    </div>
                                    <div className="text-violet-950 w-5 h-5 font-bold">
                                        <ChevronDownIcon
                                            className="text-violet10 transition-transform duration-200 ease-[cubic-bezier(0.87,_0,_0.13,_1)] group-data-[state=open]:rotate-180"
                                            aria-hidden
                                        />
                                    </div>
                                </div>
                            </Accordion.Trigger>
                        </Accordion.Header>
                        <Accordion.Content className="px-4">
                            <CampaignAttentionCreation banner={banner} onBannerChange={handleBannerChange} 
                                CTAHeader={CTAHeader} onCTAHeaderChange={handleCTAHeaderChange} 
                                CTADescription={CTADescription} onCTADescriptionChange={handleCTADescriptionChange} 
                                CTAButton={CTAButton} onCTAButtonChange={handleCTAButtonChange} 
                                destinationURL={destinationURL} onDestinationURLChange={handleDestinationURLChange} 
                                
                            />
                        </Accordion.Content>
                    </Accordion.Item>
                    <Accordion.Item value="item-4">
                        <Accordion.Header className="">
                            <Accordion.Trigger className="group w-full px-4">
                                <div className="flex py-4 px-2 justify-between items-center border-t border-violet-950 group-data-[state=closed]:bg-zinc-500/20">
                                    <div className="text-violet-950 font-default font-bold text-sm">
                                        Step 4: Set Attention Budget
                                    </div>
                                    <div className="text-violet-950 w-5 h-5 font-bold">
                                        <ChevronDownIcon
                                            className="text-violet10 transition-transform duration-200 ease-[cubic-bezier(0.87,_0,_0.13,_1)] group-data-[state=open]:rotate-180"
                                            aria-hidden
                                        />
                                    </div>
                                </div>
                            </Accordion.Trigger>
                        </Accordion.Header>
                        <Accordion.Content className="px-4">
                            <CampaignBudget 
                                budget={budget} onBudgetChange={handleBudgetChange} 
                                refereeTarget={refereeTarget} onRefereeTargetChange={handleRefereeTargetChange} 
                                campaignOwnerReward={campaignOwnerReward} onCampaignOwnerRewardChange={handleCampaignOwnerRewardChange} 
                                referrerReward={referrerReward} onReferrerRewardChange={handleReferrerRewardChange} 
                                decimals={decimals} coinName={coinName} onCoinTypeChange={handleCoinTypeChange}
                            />
                        </Accordion.Content>
                    </Accordion.Item>
                </Accordion.Root>
                <div className="text-center text-red-600 mt-4">
                    {errorMessage}
                </div>
                <div className='flex justify-center gap-x-4 w-full mt-5 pb-20'>
                    <ShortPrimaryButton onClick={onSubmit}>
                        <div className="text-white text-base font-bold font-default">Create</div>
                    </ShortPrimaryButton>
                    <CreateCampaignDrawer budget={budget!} refereeTarget={refereeTarget!} campaignOwnerReward={campaignOwnerReward!} 
                    referrerReward={referrerReward!} onSubmit={onConfirm} 
                    onCancel={handleConfirmCancel} decimals={decimals} coinName={coinName}
                    inbalance={inbalance} isOpen={isOpen} initialCountdown={10}
                    onTokenUSDPriceMistChange={handleTokenUSDPriceMistChange} 
                    onPaymentTokenMistChange={handlePaymentTokenMistChange} coinType={coinType}/>
                    {/* <div onClick={() => window.location.replace(CAMPAIGN_MARKETPLACE_ROUTE)} className="w-40 h-12 px-4 py-2.5 hover:border-pupple/80 border-purpple border-2 rounded-lg justify-center items-center gap-2.5 inline-flex">
                        <div className="Label text-center text-purpple text-base font-bold font-['Roboto']">Cancel</div>
                    </div> */}
                    <ShortSecondaryButton onClick={() => window.location.replace(CAMPAIGN_MARKETPLACE_ROUTE)}>  
                        <div className="text-violet-950 text-base font-bold font-default">Cancel</div>
                    </ShortSecondaryButton>
                </div>
                <BottomNav index={3} user={null}/>
            </div>
        )
    })