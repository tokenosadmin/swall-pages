import CampaignFeeStructure from "components/campaign-fee-structure"
import { CAMPAIGN_CREATE_ROUTE, NETWORK_FEE_PERCENT, WALLET_HOME_ROUTE } from "const"
import { Drawer } from "vaul";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "~/components/ui/select"
import { useEffect, useState } from "react";
import { SWALL_COINS_PACKAGE_ID } from "~/lib/api/move";
import { fetchPost } from "~/client";
import { getMultiplier } from "~/utils";



const CreateCampaignDrawer = ({budget, refereeTarget, campaignOwnerReward, referrerReward, initialCountdown,
    onSubmit, onCancel, inbalance, isOpen, onTokenUSDPriceMistChange, 
    onPaymentTokenMistChange, decimals, coinName, coinType}
    : {budget: number, refereeTarget: number, campaignOwnerReward: number, 
        referrerReward: number, initialCountdown: number, onSubmit: () => void, onCancel: () => void, 
        inbalance: boolean, isOpen: boolean, onTokenUSDPriceMistChange: (value: number) => void, 
        onPaymentTokenMistChange: (value: number) => void, decimals: number, coinName: string, coinType: string}) => {
    
    const [countdown, setCountdown] = useState<number>(initialCountdown)
    //const [coinType, setCoinType] = useState<string>(`${SWALL_COINS_PACKAGE_ID}::sui_coin::SUI_COIN`)
   // const [value, setValue] = useState<string>("sui_coin")
    const [tokenUSDPriceMist, setTokenUSDPriceMist] = useState<number>(0)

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
        onTokenUSDPriceMistChange(coinData.usd_price_mist)

       let TOTAL_FEE_USD = Number(budget) + Number(budget) * NETWORK_FEE_PERCENT / 100
       // console.log('TOTAL_FEE_USD', TOTAL_FEE_USD)
       let multiplier = getMultiplier(decimals)
       let paymentTokenMistValue = Math.round(TOTAL_FEE_USD * multiplier * multiplier / coinData.usd_price_mist)
        //setPaymentTokenMist(paymentTokenMistValue)
       onPaymentTokenMistChange(paymentTokenMistValue)
    }

    useEffect(() => {
        if (isOpen) {
            setCountdown(initialCountdown); // Reset countdown when drawer is opened
            getData(); // Fetch price when drawer is opened

            const countdownInterval = setInterval(() => {
                setCountdown(prevCountdown => {
                    if (prevCountdown <= 1) {
                        //clearInterval(countdownInterval);
                        getData(); // Fetch price when countdown ends
                        //setCountdown(initialCountdown); // Restart countdown
                        return initialCountdown;
                    }
                    return prevCountdown - 1;
                });
            }, 1000);

            return () => clearInterval(countdownInterval);
        }
    }, [isOpen, initialCountdown]);

    // const handleCoinSelect = async (value: string) => {
    //     let newCoinType = `${SWALL_COINS_PACKAGE_ID}::${value}::${value.toUpperCase()}`
    //     onInBalanceChange(false)
    //     setValue(value)
    //     setCoinType(newCoinType)
    //     onCoinTypeChange(newCoinType)

    //     let coinData = await fetchPost("/api/coin/getkv", {
    //         typeName: newCoinType
    //     })
    //     console.log('coinData', coinData)
    //     if (!coinData) {
    //         throw new Error('Coin data not found')
    //     }
    //     // console.log('in getData', coinData)
    //     setTokenUSDPriceMist(coinData.usd_price_mist)
    //     onTokenUSDPriceMistChange(coinData.usd_price_mist)

    //     let TOTAL_FEE_USD = Number(budget) + Number(budget) * NETWORK_FEE_PERCENT / 100
    //    // console.log('TOTAL_FEE_USD', TOTAL_FEE_USD)
    //     let multiplier = getMultiplier(decimals)
    //     let paymentTokenMistValue = Math.round(TOTAL_FEE_USD * multiplier * multiplier / coinData.usd_price_mist)
    //     //setPaymentTokenMist(paymentTokenMistValue)
    //     onPaymentTokenMistChange(paymentTokenMistValue)
    // }

    return (
        <Drawer.Root dismissible={false} open={isOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Title className="text-white">Payment</Drawer.Title>
            <Drawer.Content className="bg-white rounded-t-[10px] h-[100%] fixed bottom-0 left-0 right-0 px-5">
            <div className="w-full">
                <div className="flex justify-between items-center p-2">
                    <div onClick={() => window.location.replace(`${CAMPAIGN_CREATE_ROUTE}`)} className="text-sky w-5 h-5 ">
                        {/* <ArrowLeftIcon/> */}
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug">Create Campaign</div>
                    <div className="text-sky text-sm font-bold font-default leading-snug"></div>
                </div>
                <div className="text-xl-bold px-2 mt-2">Payment Confirmation</div>
                <div className="text-sm-normal px-2 mt-2">Before proceeding, review the information to ensure everything is correct.</div>
                {/* <div className="mt-2">
                    <Select value={value} defaultValue="sui_coin" onValueChange={(value) => {
                        handleCoinSelect(value)
                    }}>
                        <SelectTrigger className="w-[150px] bg-white text-violet-950">
                            <SelectValue placeholder="SUI TEST"/>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="sui_coin">SUI TEST</SelectItem>
                            <SelectItem value="stable_coin">USD COIN</SelectItem>
                        </SelectContent>
                    </Select>
                </div> */}
                <div className="px-2">
                    <CampaignFeeStructure budget={budget} refereeTarget={refereeTarget} campaignOwnerReward={campaignOwnerReward} 
                    referrerReward={referrerReward} decimals={decimals} tokenUSDPriceMist={tokenUSDPriceMist} coinName={coinName}/>
                </div>
                {/* <div className="text-white text-lg font-bold mt-4">
                    Time remaining: {countdown} seconds
                </div> */}
                {inbalance && <div className="text-red-600 text-xs font-bold font-default mt-2">Your wallet doesn't have enough funds to proceed. Please top up your tokens before making a purchase.</div>}
                <div className="flex flex-col gap-y-2 mt-4 px-2">
                    <div className="text-violet-950 text-xs-normal">Note:</div>
                    <div className="text-violet-950 text-xs-normal">#Percentage of reward given to the campaign owner and referrer per referee’s claim. For details, <a className="underline" href="https://www.swall.xyz/#comp-m7x71jjf" target="_blank" rel="noopener noreferrer">visit our support page</a>.</div>
                    <div className="text-violet-950 text-xs-normal">*Percentage of budget allocated for all referees. For details, <a className="underline" href="https://www.swall.xyz/#comp-m7x71jjf" target="_blank" rel="noopener noreferrer">visit our support page</a>. </div>
                </div>          
                <div className='flex justify-center gap-x-4 w-full my-5'>
                    {inbalance && <ShortPrimaryButton onClick={() => window.location.replace(`${WALLET_HOME_ROUTE}`)}>
                        <div className="text-white text-base font-bold font-default">Top Up</div>
                    </ShortPrimaryButton>}
                    {!inbalance && <ShortPrimaryButton onClick={onSubmit}>
                        <div className="text-white text-base font-bold font-default">Create</div>
                    </ShortPrimaryButton>}
                    <ShortSecondaryButton onClick={onCancel}>
                        <div className="text-violet-950 text-base font-bold font-default">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default CreateCampaignDrawer;