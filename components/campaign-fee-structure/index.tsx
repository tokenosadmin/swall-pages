import { CHANNEL_FEE_USD, NETWORK_FEE_PERCENT } from "const";


export default function CampaignFeeStructure({channelName, price} : {channelName: string, price: number}) {
    
    let TOTAL_FEE_USD = CHANNEL_FEE_USD + CHANNEL_FEE_USD * NETWORK_FEE_PERCENT / 100
    
    return (
    <div className="rounded-xl bg-white border border-violet-950 mt-4 px-4">
        <div className="flex justify-between py-2 border-b border-violet-950">
            <div className="text-violet-950 text-sm font-bold font-default">Reward Distribution</div>
            {/* <div className="text-violet-950 text-sm font-normal font-default">{channelName}</div> */}
        </div>
        <div className="flex flex-col gap-y-2 border-b border-zinc-500 pb-4">
            <div className="grid grid-cols-6 w-full mt-4">
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">Campaign Owner</div>
                </div>
                <div className="col-span-1">
                    <div className="text-zinc-500 text-xs font-normal font-default">17.5%</div>
                </div>
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">≈ $0.12 per claim</div>
                </div>
                <div className="col-span-1">
                    <div className="text-violet-950 text-xs font-normal font-default">$175.00</div>
                </div>
            </div>
            <div className="grid grid-cols-6 w-full">
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">Referrer</div>
                </div>
                <div className="col-span-1">
                    <div className="text-zinc-500 text-xs font-normal font-default">17.5%</div>
                </div>
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">≈ $0.12 per claim</div>
                </div>
                <div className="col-span-1">
                    <div className="text-violet-950 text-xs font-normal font-default">$175.00</div>
                </div>
            </div>
            <div className="grid grid-cols-6 w-full">
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">Referee</div>
                </div>
                <div className="col-span-1">
                    <div className="text-zinc-500 text-xs font-normal font-default">17.5%</div>
                </div>
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">≈ $0.12 per claim</div>
                </div>
                <div className="col-span-1">
                    <div className="text-violet-950 text-xs font-normal font-default">$175.00</div>
                </div>
            </div>
            <div className="text-sky text-xs font-normal font-default">
                (Referee Target is 1,500)
            </div>
        </div>
        <div className="flex flex-col gap-y-2 pt-2 border-b border-zinc-500">
            <div className="flex justify-between">
                    <div className="text-zinc-500 text-sm font-bold font-default">Proposed Budget (USD)</div>
                    <div className="text-violet-950 text-sm font-bold font-default">$ 1000</div>
                </div>
            <div className="flex justify-between py-2">
                <div className="text-zinc-500 text-sm font-normal font-default">Network Fee (USD)</div>
                <div className="text-violet-950 text-sm font-normal font-default">$ 60</div>
            </div>
        </div>
        <div className="flex flex-col gap-y-2 py-2">
            <div className="flex justify-between py-2">
                <div className="text-zinc-500 text-sm font-bold font-default">Total Amount (USD)</div>
                <div className="text-violet-950 text-sm font-bold font-default">$ 1060</div>
            </div>
            <div className="flex justify-between">
                <div className="text-zinc-500 text-sm font-bold font-default">Token (SUI)</div>
                <div className="text-violet-950 text-sm font-bold font-default">≈ 525.05 SUI</div>
            </div>
        </div>
    </div>
    )
}   