import { CHANNEL_FEE_USD, NETWORK_FEE_PERCENT, SUI_MIST } from "const";
import { convertWith2Decimals, convertWith4Decimals, getMultiplier } from "~/utils";
import Decimal from 'decimal.js';
import { useEffect, useState } from "react";

export default function CampaignFeeStructure({budget, refereeTarget, campaignOwnerReward, referrerReward,
     decimals, tokenUSDPriceMist, coinName} 
    : {budget: number, refereeTarget: number, campaignOwnerReward: number, referrerReward: number, 
        decimals: number, tokenUSDPriceMist: number, coinName: string}) {
    const [networkFeeUSD, setNetworkFeeUSD] = useState<number>(0)
    const [totalAmountUSD, setTotalAmountUSD] = useState<number>(0)
    const [paymentTokenMistValue, setPaymentTokenMistValue] = useState<number>(0)

    useEffect(() => {
        if (budget && refereeTarget && tokenUSDPriceMist) {
            console.log('budget', budget)
            let networkFeeUSD: number = (new Decimal(budget).mul(NETWORK_FEE_PERCENT).div(100)).toNumber()
            let minimumCampaignProtocolFeeUSD = (new Decimal(Number(refereeTarget) + Number(refereeTarget)).mul(2)).div(10000).toNumber()
            console.log('minimumCampaignProtocolFeeUSD', minimumCampaignProtocolFeeUSD)
            if (minimumCampaignProtocolFeeUSD > networkFeeUSD) {
                networkFeeUSD = minimumCampaignProtocolFeeUSD
            }
            setNetworkFeeUSD(networkFeeUSD)
            let totalAmountUSD = new Decimal(budget).add(networkFeeUSD).toNumber()
            setTotalAmountUSD(totalAmountUSD)
            console.log('TOTAL_FEE_USD', totalAmountUSD)
            let multiplier = getMultiplier(decimals)
            let paymentTokenMistValue = Math.round(totalAmountUSD * multiplier * multiplier / tokenUSDPriceMist)
            setPaymentTokenMistValue(paymentTokenMistValue)
            console.log('paymentTokenMistValue', paymentTokenMistValue)
        }
    }, [budget, refereeTarget, tokenUSDPriceMist])



    // useEffect(() => {
    //     const getPrice = async () => {
    //         let suiUsePriceData: any= await sui.getObject({
    //             id: CAMPAIGN_ORACLE_OBJECT_ID,
    //             options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
    //         })
    //         //console.log(suiUsePriceData.data?.content?.fields.price)
    //         let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
    //         setSuiUSDMIST(suiUSDMIST)

    //     }
    //     getPrice()
    // }, [])
    
    return (
    <div className="rounded-xl bg-white border border-violet-950 mt-4 px-4">
        <div className="flex justify-between py-2 border-b border-violet-950">
            <div className="text-violet-950 text-sm font-bold font-default">Reward Distribution</div>
        </div>
        <div className="flex flex-col gap-y-2 border-b border-zinc-500 pb-4">
            <div className="grid grid-cols-6 w-full mt-4">
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">Campaign Owner</div>
                </div>
                <div className="col-span-1">
                    <div className="text-zinc-500 text-xs font-normal font-default">{campaignOwnerReward}% <span className="text-violet-950 text-xs font-normal font-default">#</span></div>
                </div>
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">≈ $ { convertWith2Decimals( budget * (campaignOwnerReward / 100) / refereeTarget, 0)} per claim</div>
                </div>
                <div className="col-span-1">
                    <div className="text-violet-950 text-xs font-normal font-default">$ { convertWith2Decimals(budget * (campaignOwnerReward / 100), 0) }</div>
                </div>
            </div>
            <div className="grid grid-cols-6 w-full">
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">Referrer</div>
                </div>
                <div className="col-span-1">
                    <div className="text-zinc-500 text-xs font-normal font-default">{referrerReward}%<span className="text-violet-950 text-xs font-normal font-default">#</span></div>
                </div>
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">≈ $ { convertWith2Decimals(budget * (referrerReward / 100) / refereeTarget, 0)} per claim</div>
                </div>
                <div className="col-span-1">
                    <div className="text-violet-950 text-xs font-normal font-default">$ { convertWith2Decimals(budget * referrerReward / 100, 0) }</div>
                </div>
            </div>
            <div className="grid grid-cols-6 w-full">
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">Referee</div>
                </div>
                <div className="col-span-1">
                    <div className="text-zinc-500 text-xs font-normal font-default">{100 - campaignOwnerReward - referrerReward}% <span className="text-violet-950 text-xs font-normal font-default">*</span></div>
                </div>
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">≈ $ { convertWith2Decimals(budget * ((100 - campaignOwnerReward - referrerReward) / 100) / refereeTarget, 0)} per claim</div>
                </div>
                <div className="col-span-1">
                    <div className="text-violet-950 text-xs font-normal font-default">$ { convertWith2Decimals(budget * (100 - campaignOwnerReward - referrerReward) / 100, 0) }</div>
                </div>
            </div>
            <div className="text-sky text-xs font-normal font-default">
                (Referee Target is {refereeTarget})
            </div>
        </div>
        <div className="flex flex-col gap-y-2 pt-2 border-b border-zinc-500">
            <div className="flex justify-between">
                    <div className="text-zinc-500 text-sm font-bold font-default">Proposed Budget (USD)</div>
                    <div className="text-violet-950 text-sm font-bold font-default">$ {budget}</div>
                </div>
            <div className="flex justify-between py-2">
                <div className="text-zinc-500 text-sm font-normal font-default">Network Fee (USD)&</div>
                <div className="text-violet-950 text-sm font-normal font-default">$ {networkFeeUSD}</div>
            </div>
        </div>
        <div className="flex flex-col gap-y-2 py-2">
            <div className="flex justify-between py-2">
                <div className="text-zinc-500 text-sm font-bold font-default">Total Amount (USD)</div>
                <div className="text-violet-950 text-sm font-bold font-default">$ {totalAmountUSD}</div>
            </div>
            <div className="flex justify-between">
                <div className="text-zinc-500 text-sm font-bold font-default">Token ({coinName})</div>
                <div className="text-violet-950 text-sm font-bold font-default">≈ {paymentTokenMistValue && convertWith4Decimals(paymentTokenMistValue, decimals)} {coinName}</div>
            </div>
        </div>
    </div>
    )
}   