import { get } from "@github/webauthn-json";
import { fetchPost, getProfileKV } from "client";
import { getCampaignKV } from "client";
import { RPID } from "lib/api/move";
import { useCampaignClaimMutation } from "lib/hooks/api";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import { useEffect, useState } from "react";
import { CAMPAIGN_CLAIM_MUTATEDB_API_ROUTE, CAMPAIGN_CLAIM_MUTATEKV_API_ROUTE, CAMPAIGN_MARKETPLACE_ROUTE, CAMPAIGN_TOPUP_GET_FIRST_BY_TIMESTAMP_API_ROUTE, CAMPAIGN_TOPUP_MUTATE_API_ROUTE, CAMPAIGN_TOPUP_MUTATEDB_API_ROUTE, WALLET_HOME_ROUTE } from "const";
import { GoogleReCaptchaProvider, GoogleReCaptchaCheckbox } from '@google-recaptcha/react';
import { convertWith2Decimals, convertWith4Decimals, getMultiplier } from "~/utils";
import BottomNav from "~/components/nav/BottomNav";
import { IoWalletOutline } from "react-icons/io5";
import IconButton from "~/components/ui/icon-button";
import CampaignPostHeader from "~/components/campaign-post-header";
import moment from "moment";
import ReCAPTCHA from 'react-google-recaptcha'
import { getMultisigKV } from "~/client/multisig";
import LongPrimaryButton from "~/components/ui/long-primary-button";

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let campaign_event_id = slug[0]
    let campaign_owner = slug[1]
    let campaign_referral = slug[2]
    let myAddress = slug[3]
    let campaign = await getCampaignKV(campaign_owner, campaign_event_id)
    // console.log('campaign', campaign)
    if (!campaign) {
        return { 
            redirect: {
                destination: '/campaignNotFound',
                permanent: false,
            },
        }
    }
    let profile = await getProfileKV(myAddress)
    return { props: { campaign: campaign, profile: profile, owner: campaign_owner, 
        referral: campaign_referral, myAddress: myAddress } };
}

export default withZkLoginSessionRequired( ({session, campaign, referral} 
    : {session: any, campaign: any, referral: any }) => {
    
    const {user, localSession} = session
    const [errorMessage, setErrorMessage] = useState<any>(null);
    const [challenge, setChallenge] = useState("");
    const [claimLoading, setClaimLoading] = useState(false)
    const [claimSuccess, setClaimSuccess] = useState(false)
    const [tokenUSDPriceMist, setTokenUSDPriceMist] = useState(0)
    const [coinName, setCoinName] = useState('')
    const [decimals, setDecimals] = useState(0)
    const [tokenMistRefereePerClaim, setTokenMistRefereePerClaim] = useState(0)
    const [usdMistRefereePerClaim, setUsdMistRefereePerClaim] = useState(0)
    const [claimed, setClaimed] = useState(false)
    const { mutateAsync: claimCampaign, isPending: isClaiming } = useCampaignClaimMutation(setErrorMessage)
    const [token, setToken] = useState('')
    const [campaignCountdown, setCampaignCountdown] = useState({days: 0, hours: 0, minutes: 0, seconds: 0});
    const [campaignEnded, setCampaignEnded] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const [myAddress, setMyAddress] = useState('')

    const handleError = async () => {
        setError(error);
        console.error('reCAPTCHA error:', error);
    };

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
            //console.log('tokenMistRefereePerClaim', tokenMistRefereePerClaim)
            setTokenMistRefereePerClaim(tokenMistRefereePerClaim)
            let usdMistRefereePerClaim = Math.round((tokenMistRefereePerClaim * tokenUSDPriceMist) / getMultiplier(decimals))
            //console.log('usdMistRefereePerClaim', usdMistRefereePerClaim)
            setUsdMistRefereePerClaim(usdMistRefereePerClaim)
            if (user.walllet) {
                let multisig = await getMultisigKV(user.walllet)
                setMyAddress(multisig.multisig_address)
            }
        }
        getData()
    }, [campaign])


    const handleClaim = async () => {
       // console.log('claim')
        const credential = await get({
            publicKey: {
                challenge,
                timeout: 60000,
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
            let claimData = await fetchPost("/api/claim/getkv", {
                claimerAddress: myAddress,
                campaign_event_id: campaign.event_id
            })
            if (claimData) {
                setClaimLoading(false)
                setClaimed(true)
                return
            }
            
            
            let input = 'Hello, world!'
            const response = await fetch('/api/claim/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    input: input,
                })
            });
            const data = await response.json();
            //console.log('data', data)
            const inputHex = Buffer.from(input).toString('hex');
            // const verifyRes = await fetch('/api/verify', {
            //     method: 'POST',
            //     headers: {
            //         'Content-Type': 'application/json',
            //     },
            //     body: JSON.stringify({
            //         output: data.output,
            //         input: inputHex,
            //         public_key: '928744da5ffa614d65dd1d5659a8e9dd558e68f8565946ef3d54215d90cba015',
            //         proof: data.proof,
            //     })
            // });
            // const verifyData = await verifyRes.json();
            // console.log('verifyData', verifyData)

            let claimResult = await claimCampaign({
                multisigAddress: myAddress,
                referral_address: referral,
                output: data.output,
                input: inputHex,
                public_key: '928744da5ffa614d65dd1d5659a8e9dd558e68f8565946ef3d54215d90cba015',
                proof: data.proof,
                campaign_id: campaign.campaign_id,
                coin_type: campaign.payment_token_type,
                campaign_package_id: campaign.campaign_package_id,
                keyPair: localSession.ephemeralKeyPair,
            })
            console.log('claimResult', claimResult)
            let claimBody = {
                digest: claimResult.txDigest,
                campaign_id: campaign.campaign_id,
                campaign_post_id: campaign.campaign_post_id,
                campaign_event_id: campaign.event_id,
                token_mist_value_per_claim: claimResult.claim.token_mist_value_per_claim,
                referee_address: claimResult.claim.referee_address,
                referee_amount_token_mist_value: claimResult.claim.referee_amount_token_mist_value,
                referral_address: claimResult.claim.referral_address,
                referral_amount_token_mist_value: claimResult.claim.referral_amount_token_mist_value,
                campaign_owner_address: claimResult.claim.campaign_owner_address,
                campaign_owner_amount_token_mist_value: claimResult.claim.campaign_owner_amount_token_mist_value,
                campaign_package_id: campaign.campaign_package_id,
                campaign_oracle_id: campaign.campaign_oracle_id,
                campaign_fee_id: campaign.campaign_fee_id,
                price_token_mist: tokenUSDPriceMist,
                status: 'ACTIVE',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            } 
            let claimRes = await fetchPost(`${CAMPAIGN_CLAIM_MUTATEDB_API_ROUTE}`, claimBody)
            let claimKVBody = {
                myAddress: myAddress,
                campaign_event_id: campaign.event_id,
                referee_address: claimResult.claim.referee_address,
                claim: claimRes
            }
            let claimKVRes = await fetchPost(`${CAMPAIGN_CLAIM_MUTATEKV_API_ROUTE}`, claimKVBody)
            //console.log('claimKVRes', claimKVRes)
            let topup = await fetchPost(`${CAMPAIGN_TOPUP_GET_FIRST_BY_TIMESTAMP_API_ROUTE}`, {
                campaign_id: campaign.campaign_id,
                //token_mist_per_claim: claimResult.claim.token_mist_value_per_claim,
            })
           // console.log('topupRes', topup)
            //console.log('topup', Number(topup[0].token_mist_value_per_claim))
           // console.log('claimResult.claim.token_mist_value_per_claim', claimResult.claim.token_mist_value_per_claim)
           // console.log('Number(topup.remaining_amount_token_mist) - Number(claimResult.claim.token_mist_value_per_claim)', Number(topup[0].remaining_amount_token_mist) - Number(claimResult.claim.token_mist_value_per_claim))
            if (topup.length > 0) {
                let topUpBody = {
                    digest: claimResult.txDigest,
                    campaign_id: topup[0].campaign_id,
                    campaign_event_id: topup[0].campaign_event_id,
                    campaign_package_id: topup[0].campaign_package_id,
                    campaign_oracle_id: topup[0].campaign_oracle_id,
                    coin_metadata_id: topup[0].coin_metadata_id,
                    topup_amount_usd: topup[0].topup_amount_usd,
                    topup_amount_token_mist_value: topup[0].topup_amount_token_mist_value,
                    token_mist_value_per_claim: topup[0].token_mist_value_per_claim,
                    no_of_target_referees: topup[0].no_of_target_referees - 1,
                    price_token_mist: tokenUSDPriceMist,
                    remaining_amount_token_mist_value: (Number(topup[0].remaining_amount_token_mist_value) - Number(claimResult.claim.token_mist_value_per_claim)).toString(),
                    payment_token_type: topup[0].payment_token_type,
                    sender_address: topup[0].sender_address,
                    current_address: topup[0].current_address,
                    timestamp_ms: topup[0].timestamp_ms,
                    status: topup[0].status,
                    campaign_fee_id: topup[0].campaign_fee_id,
                    created_at: topup[0].created_at,
                    updated_at: topup[0].updated_at
                }
                let topupRes = await fetchPost(`${CAMPAIGN_TOPUP_MUTATEDB_API_ROUTE}`, topUpBody)
               // console.log('topupRes', topupRes)
            }
            setClaimSuccess(true)
            setClaimLoading(false)
        } else {
            setClaimLoading(false)
            setErrorMessage('Failed to claim')
        }
    }

    const handleRecaptchaChange = (token: any) => {
        setToken(token)
        handleClaim()
        setClaimLoading(true)
    }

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
    
    return (
    <div className="w-screen bg-yellow">
        <div className="grid grid-rows-10 pb-20 h-screen">
            {/* <div className="flex items-center row-span-1 px-4">
                <img src="/images/swall.png" width={119} height={76}/>
            </div> */}
            <div className="row-span-2">
                <CampaignPostHeader campaign={campaign} campaignCountdown={campaignCountdown} referral={referral} myAddress={myAddress}/>
            </div>
            <div className="row-span-6 flex flex-col gap-y-6 justify-center items-center">
                <div className="flex justify-center items-center text-6xl font-black font-default text-violet-950">
                    USD {usdMistRefereePerClaim && convertWith2Decimals(usdMistRefereePerClaim, decimals)}
                </div>
                <div className="flex justify-center items-center text-base-normal">   
                    Approxiamte {coinName} {tokenMistRefereePerClaim && convertWith4Decimals(tokenMistRefereePerClaim, decimals)}
                </div>
            </div>
            <div className="row-span-2 flex flex-col justify-center items-center">
                {/* {!claimLoading && !claimSuccess && <GoogleReCaptchaProvider
                        type="v2-checkbox"
                        siteKey="6Ld0i9EqAAAAAGsF6Fge0tbNOlMvaNJskyhnvePt"
                        onError={handleError}
                    > */}
                        {/* secret key: 6Ld0i9EqAAAAAArFOXfpA0LuoMVDZ5K7o6aWJQFZ */}
                        {/* <GoogleReCaptchaCheckbox
                            onChange={handleRecaptchaChange}
                            onError={handleError}
                        />
                        {error && (
                            <div className="text-red-500 text-sm">
                                {error.message}
                            </div>)}
                    </GoogleReCaptchaProvider>} */}
                    {!claimLoading && !claimSuccess && <ReCAPTCHA
                        sitekey="6Ld0i9EqAAAAAGsF6Fge0tbNOlMvaNJskyhnvePt"
                        onChange={handleRecaptchaChange}
                    />}
                {claimSuccess && <div className="flex flex-col gap-y-4 justify-center items-center">
                    <div className="text-base-bold px-6">
                        You’re all set! Your reward has been added to your wallet.
                    </div>
                    <div className="flex flex-col justify-center items-center">
                        <IconButton
                            onClick={() => {
                                window.location.replace(`${WALLET_HOME_ROUTE}/${myAddress}`)
                            }}
                        >
                            <IoWalletOutline className="text-white w-6 h-6" />
                        </IconButton>
                        <div className="text-sm-normal text-sky">Check Wallet</div>
                    </div>
                </div>}
                {claimed && <div className="flex flex-col gap-y-4 justify-center items-center">
                    <div className="text-base-bold">
                        You’ve already claimed your reward.
                    </div>
                    <LongPrimaryButton
                        onClick={() => {
                            window.location.replace(`${CAMPAIGN_MARKETPLACE_ROUTE}/${myAddress}`)
                        }}
                    >
                        My Campaigns
                    </LongPrimaryButton>
                </div>}
                {claimLoading && <div className="flex justify-center items-center text-xl font-black font-default text-violet-950">
                    Claiming...
                </div>}
            </div>
        </div>
        <BottomNav index={3} user={user} />
    </div>
    )
})