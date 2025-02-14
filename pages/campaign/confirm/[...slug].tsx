

import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import CampaignFeeStructure from "components/campaign-fee-structure";
import { CAMPAIGN_CREATE_ROUTE, CAMPAIGN_MARKETPLACE_ROUTE, NETWORK_FEE_PERCENT } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useEffect, useState } from "react";
import { fetchPost } from "~/client";
import LongPrimaryButton from "~/components/ui/long-primary-button";
import { GetServerSideProps } from "next";
import { getCampaignKV } from "~/client";
import { sui } from "~/lib/api/shinami";

export const getServerSideProps: GetServerSideProps = async (context) => {
    let coinType = ''
    if ( context.query.coinType ) {
        coinType = context.query.coinType as string
        console.log('in coinType ' + coinType)
    }
    const { slug } = context.params as { slug: string };
    let campaign_event_id = slug[0]
    let campaign_owner = slug[1]
    let myAddress = slug[2]
    let campaign = await getCampaignKV(campaign_owner, campaign_event_id)
    
    console.log('campaign', campaign)
    if (!campaign) {
        return { 
            redirect: {
                destination: '/campaignNotFound',
                permanent: false,
            },
        }
    }
    return { props: { campaign: campaign, coinType: coinType, myAddress: myAddress } };
}

export default withZkLoginSessionRequired( ({session, campaign, coinType, myAddress} 
    : {session: any, campaign: any, coinType: any, myAddress: any}) => {

    const [tokenUSDPriceMist, setTokenUSDPriceMist] = useState<number>(0)
    const [decimals, setDecimals] = useState<number>(0)
    const [coinName, setCoinName] = useState<string>('')
    let budget = campaign.budget_usd
    let refereeTarget = campaign.number_of_target_referees
    let campaignOwnerReward = campaign.campaign_owner_reward_percentage
    let referrerReward = campaign.campaign_referral_reward_percentage
    const onBack = () => {
        window.location.replace(`${CAMPAIGN_MARKETPLACE_ROUTE}/${myAddress}`)
    }

    useEffect(() => {
        const getData = async () => {
            let coinMetadata = await sui.getCoinMetadata({ coinType: coinType })
            if (!coinMetadata) {
                throw new Error("Coin metadata not found");
            }
            console.log('coinMetadata', coinMetadata)
            setDecimals(coinMetadata.decimals)
            setCoinName(coinMetadata.name)
            let coinData = await fetchPost("/api/coin/getkv", {
                typeName: coinType
            })
            //console.log('coinData', coinData)
            if (!coinData) {
                throw new Error('Coin data not found')
            }
            // console.log('in getData', coinData)
            setTokenUSDPriceMist(coinData.usd_price_mist)
        }
        getData()
    }, [coinType])
    
    return (
        <div className="w-screen h-auto">
        <div className="flex justify-between items-center p-2">
            <div onClick={() => window.location.replace(`${CAMPAIGN_CREATE_ROUTE}/${myAddress}`)} className="text-sky w-5 h-5 ">
                <ArrowLeftIcon/>
            </div>
            <div className="text-sky text-lg font-bold font-default leading-snug">Create Campaign</div>
            <div className="text-sky text-sm font-bold font-default leading-snug"></div>
        </div>
        <div className="text-base-bold px-2 mt-2">Transaction Completed</div>
        <div className="text-sm-normal px-2 mt-2">Your new campaign has been successfully processed. The transaction is complete, and the payment will be reflected in your wallet shortly.</div>
        <div className="px-2">
            <CampaignFeeStructure budget={budget} refereeTarget={refereeTarget} campaignOwnerReward={campaignOwnerReward} 
            referrerReward={referrerReward} decimals={decimals} tokenUSDPriceMist={tokenUSDPriceMist} coinName={coinName}/>
        </div>        
        <div className='flex justify-center gap-x-4 w-full my-5'>
            <LongPrimaryButton onClick={onBack}>
                <div className="text-white text-base font-bold font-default">My Campaigns</div>
            </LongPrimaryButton>
        </div>
    </div>
    )
})