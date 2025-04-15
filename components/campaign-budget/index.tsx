import CampaignFeeStructure from "components/campaign-fee-structure";
import { useEffect, useState } from "react";
import { SWALL_COINS_PACKAGE_ID } from "~/lib/api/move";
import { fetchPost } from "~/client";
import { getMultiplier } from "~/utils";
import { NETWORK_FEE_PERCENT } from "~/const";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "~/components/ui/select"

export default function CampaignBudget({budget, onBudgetChange, refereeTarget, onRefereeTargetChange, 
    campaignOwnerReward, onCampaignOwnerRewardChange, referrerReward, onReferrerRewardChange, 
    onCoinTypeChange, decimals, coinName}
    : 
    {budget: any, onBudgetChange: (value: string) => void, refereeTarget: any, onRefereeTargetChange: (value: string) => void, 
    campaignOwnerReward: any, onCampaignOwnerRewardChange: (value: string) => void, 
    referrerReward: any, onReferrerRewardChange: (value: string) => void, 
    onCoinTypeChange: (value: string) => void, 
    decimals: number, coinName: string}) {

    const [coinType, setCoinType] = useState<string>(`${SWALL_COINS_PACKAGE_ID}::sui_coin::SUI_COIN`)
    const [tokenUSDPriceMist, setTokenUSDPriceMist] = useState<number>(0)
    const [value, setValue] = useState<string>('')
    
    useEffect(() => {
        const getData = async () => {
            console.log('coinType', coinType)
            let coinData = await fetchPost("/api/coin/getkv", {
                typeName: coinType
            })
           // console.log('coinData', coinData)
            if (!coinData) {
                throw new Error('Coin data not found')
            }
            // console.log('in getData', coinData)
            setTokenUSDPriceMist(coinData.usd_price_mist)
            // onTokenUSDPriceMistChange(coinData.usd_price_mist)
    
           // let TOTAL_FEE_USD = Number(budget) + Number(budget) * NETWORK_FEE_PERCENT / 100
           // console.log('TOTAL_FEE_USD', TOTAL_FEE_USD)
            //let multiplier = getMultiplier(decimals)
            //let paymentTokenMistValue = Math.round(TOTAL_FEE_USD * multiplier * multiplier / coinData.usd_price_mist)
            //setPaymentTokenMist(paymentTokenMistValue)
            //onPaymentTokenMistChange(paymentTokenMistValue)
        }
        getData()
    }, [])

    const handleCoinSelect = async (value: string) => {
        let newCoinType = `${SWALL_COINS_PACKAGE_ID}::${value}::${value.toUpperCase()}`
        //onInBalanceChange(false)
        setValue(value)
        setCoinType(newCoinType)
        onCoinTypeChange(newCoinType)

        let coinData = await fetchPost("/api/coin/getkv", {
            typeName: newCoinType
        })
       // console.log('coinData', coinData)
        if (!coinData) {
            throw new Error('Coin data not found')
        }
        // console.log('in getData', coinData)
        setTokenUSDPriceMist(coinData.usd_price_mist)

       // let TOTAL_FEE_USD = Number(budget) + Number(budget) * NETWORK_FEE_PERCENT / 100
       // console.log('TOTAL_FEE_USD', TOTAL_FEE_USD)
       // let multiplier = getMultiplier(decimals)
       // let paymentTokenMistValue = Math.round(TOTAL_FEE_USD * multiplier * multiplier / coinData.usd_price_mist)
        //setPaymentTokenMist(paymentTokenMistValue)
       //onPaymentTokenMistChange(paymentTokenMistValue)
    }


    const handleBudgetChange = (e: any) => {
       //setBudget(e.target.value);
        onBudgetChange(e.target.value);
    }

    const handleRefereeTargetChange = (e: any) => {
       // setRefereeTarget(e.target.value);
        onRefereeTargetChange(e.target.value);
    }   

    const handleCampaignOwnerRewardChange = (e: any) => {
       // setCampaignOwnerReward(e.target.value);
        onCampaignOwnerRewardChange(e.target.value);
    }

    const handleReferrerRewardChange = (e: any) => {
       // setReferrerReward(e.target.value);
        onReferrerRewardChange(e.target.value);
    }

    return (
        <div className="px-2 pb-4">
            <div className="flex-col justify-start items-start inline-flex w-full">
                <div className="text-violet-950 text-sm font-normal font-default">Budget<span className='text-red-600'>*</span></div>
                <input value={budget} onChange={handleBudgetChange} 
                className="text-violet-950 text-base font-normal font-default" placeholder='Enter Amount'>
                </input>
            </div>
            <div className="flex-col justify-start items-start inline-flex w-full mt-2">
                <div className="text-violet-950 text-sm font-normal font-default">Rereree Target<span className='text-red-600'>*</span></div>
                <input value={refereeTarget} onChange={handleRefereeTargetChange} 
                className="text-violet-950 text-base font-normal font-default" placeholder='Enter number of referees'>
                </input>
            </div>
            <div className="flex-col justify-start items-start inline-flex w-full mt-2">
                <div className="text-violet-950 text-sm font-normal font-default">Campaign Owner Reward Per Claim<span className='text-red-600'>*</span>(%)</div>
                <input value={campaignOwnerReward} onChange={handleCampaignOwnerRewardChange} 
                className="text-violet-950 text-base font-normal font-default" placeholder='Enter percentage'>
                </input>
            </div>
            <div className="flex-col justify-start items-start inline-flex w-full mt-2">
                <div className="text-violet-950 text-sm font-normal font-default">Referrer Reward Per Claim<span className='text-red-600'>*</span>(%)</div>
                <input value={referrerReward} onChange={handleReferrerRewardChange} 
                className="text-violet-950 text-base font-normal font-default" placeholder='Enter percentage'>
                </input>
            </div>
            <div className="mt-2">
            <div className="text-violet-950 text-sm font-normal font-default">Coin Type<span className='text-red-600'>*</span></div>
                <Select value={value} defaultValue="sui_coin" onValueChange={(value) => {
                    handleCoinSelect(value)
                }}>
                    <SelectTrigger className="w-[150px] text-violet-950">
                        <SelectValue placeholder="SUI SWALL"/>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="sui_coin">SUI SWALL</SelectItem>
                        <SelectItem value="stable_coin">USDC SWALL</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <CampaignFeeStructure budget={budget} refereeTarget={refereeTarget}
            campaignOwnerReward={campaignOwnerReward} referrerReward={referrerReward}
            decimals={decimals} tokenUSDPriceMist={tokenUSDPriceMist} coinName={coinName}/>
            <div className="flex flex-col gap-y-2 mt-4">
                <div className="text-xs-normal">Note:</div>
                <div className="text-xs-normal">#Percentage of reward given to the campaign owner and referrer per referee’s claim. 
                    For details, <a className="underline" href="https://www.swall.xyz/#comp-m7x71jjf" target="_blank" rel="noopener noreferrer">visit our support page</a>.</div>
                <div className="text-xs-normal">*Percentage of budget allocated for all referees. 
                    For details, <a className="underline" href="https://www.swall.xyz/#comp-m7x71jjf" target="_blank" rel="noopener noreferrer">visit our support page</a>. </div>
                <div className="text-xs-normal">&A minimum network fee is applied if the budget is less than
                    the total gas fee for reward claims. For details, <a className="underline" href="https://www.swall.xyz/#comp-m7x71jjf" target="_blank" rel="noopener noreferrer">visit our support page</a>. </div>
            </div>
        </div>
    )
}   