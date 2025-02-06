import { NETWORK_FEE_PERCENT } from "const";
import { convertWith4Decimals, getMultiplier } from "~/utils";


export default function ChannelFeeStructure({channelName, decimals, tokenUSDPriceMist, channelFeeUSD, coinName, } 
    : {channelName: string, decimals: number, tokenUSDPriceMist: number, channelFeeUSD: number, coinName: string }) {
    
    //let TOTAL_FEE_USD = CHANNEL_FEE_USD + CHANNEL_FEE_USD * NETWORK_FEE_PERCENT / 100
    // let multiplier = getMultiplier(decimals)
    // let payment_amount_token_mist = TOTAL_FEE_USD * multiplier * multiplier / priceMist

    let TOTAL_FEE_USD = Number(channelFeeUSD) + Number(channelFeeUSD) * NETWORK_FEE_PERCENT / 100
    // console.log('TOTAL_FEE_USD', TOTAL_FEE_USD)
    let multiplier = getMultiplier(decimals)
    let paymentTokenMistValue = Math.round(TOTAL_FEE_USD * multiplier * multiplier / tokenUSDPriceMist)
    console.log('paymentTokenMistValue', paymentTokenMistValue)

    return (
        <div className="shadow-lg rounded-xl bg-white mt-4 px-4">
        <div className="flex justify-between py-2 border-b border-zinc-500">
            <div className="text-zinc-500 text-sm font-normal font-default">Channel Name</div>
            <div className="text-violet-950 text-sm font-normal font-default">{channelName}</div>
        </div>
        <div className="flex justify-between py-2">
            <div className="text-zinc-500 text-sm font-normal font-default">Channel Price (USD)</div>
            <div className="text-violet-950 text-sm font-normal font-default">$ {channelFeeUSD}</div>
        </div>
        <div className="flex justify-between py-2">
            <div className="text-zinc-500 text-sm font-normal font-default">Network Fee (USD)</div>
            <div className="text-violet-950 text-sm font-normal font-default">$ {channelFeeUSD * NETWORK_FEE_PERCENT / 100}</div>
        </div>
        <div className="flex justify-between py-2">
            <div className="text-zinc-500 text-sm font-bold font-default">Total Amount (USD)</div>
            <div className="text-violet-950 text-sm font-normal font-default">$ {Number(channelFeeUSD) * NETWORK_FEE_PERCENT / 100 + Number(channelFeeUSD)}</div>
        </div>
        <div className="flex justify-between">
            <div className="text-zinc-500 text-sm font-bold font-default">   ≈  </div>
            <div className="text-violet-950 text-sm font-normal font-default">{paymentTokenMistValue && convertWith4Decimals(paymentTokenMistValue, decimals)} {coinName}</div>
        </div>
    </div>
    )
}   