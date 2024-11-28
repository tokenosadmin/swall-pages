import { CHANNEL_FEE_USD, NETWORK_FEE_PERCENT } from "const";


export default function ChannelFeeStructure({channelName, price} : {channelName: string, price: number}) {
    
    let TOTAL_FEE_USD = CHANNEL_FEE_USD + CHANNEL_FEE_USD * NETWORK_FEE_PERCENT / 100
    
    return (
        <div className="shadow-lg rounded-xl bg-white mt-4 px-4">
        <div className="flex justify-between py-2 border-b border-zinc-500">
            <div className="text-zinc-500 text-sm font-normal font-default">Channel Name</div>
            <div className="text-violet-950 text-sm font-normal font-default">{channelName}</div>
        </div>
        <div className="flex justify-between py-2">
            <div className="text-zinc-500 text-sm font-normal font-default">Channel Price (USD)</div>
            <div className="text-violet-950 text-sm font-normal font-default">$ {CHANNEL_FEE_USD}</div>
        </div>
        <div className="flex justify-between py-2">
            <div className="text-zinc-500 text-sm font-normal font-default">Network Fee (USD)</div>
            <div className="text-violet-950 text-sm font-normal font-default">$ {CHANNEL_FEE_USD * NETWORK_FEE_PERCENT / 100}</div>
        </div>
        <div className="flex justify-between py-2">
            <div className="text-zinc-500 text-sm font-bold font-default">Total Amount (USD)</div>
            <div className="text-violet-950 text-sm font-normal font-default">$ {TOTAL_FEE_USD}</div>
        </div>
        <div className="flex justify-between">
            <div className="text-zinc-500 text-sm font-bold font-default">   ≈  </div>
            <div className="text-violet-950 text-sm font-normal font-default">{Math.floor(TOTAL_FEE_USD/ price * 10000) / 10000} SUI</div>
        </div>
    </div>
    )
}   