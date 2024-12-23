import { CHANNEL_FEE_USD, NETWORK_FEE_PERCENT, SUI_MIST } from "const";
import { CAMPAIGN_ORACLE_OBJECT_ID } from "lib/api/move";
import { sui } from "lib/api/shinami";
import { useEffect, useState } from "react";

export default function CampaignFeeStructure({budget, refereeTarget, campaignOwnerReward, referrerReward} 
    : {budget: number, refereeTarget: number, campaignOwnerReward: number, referrerReward: number}) {
    
    const [suiUSDMIST, setSuiUSDMIST] = useState(0)

    useEffect(() => {
        const getPrice = async () => {
            let suiUsePriceData: any= await sui.getObject({
                id: CAMPAIGN_ORACLE_OBJECT_ID,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            })
            //console.log(suiUsePriceData.data?.content?.fields.price)
            let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
            setSuiUSDMIST(suiUSDMIST)

        }
        getPrice()
    }, [])
    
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
                    <div className="text-zinc-500 text-xs font-normal font-default">{campaignOwnerReward}%</div>
                </div>
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">≈ $ {Math.floor(budget * campaignOwnerReward / refereeTarget * 100) / 10000} per claim</div>
                </div>
                <div className="col-span-1">
                    <div className="text-violet-950 text-xs font-normal font-default">$ {budget * campaignOwnerReward / 100}</div>
                </div>
            </div>
            <div className="grid grid-cols-6 w-full">
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">Referrer</div>
                </div>
                <div className="col-span-1">
                    <div className="text-zinc-500 text-xs font-normal font-default">{referrerReward}%</div>
                </div>
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">≈ $ {Math.floor(budget * referrerReward / refereeTarget * 100) / 10000} per claim</div>
                </div>
                <div className="col-span-1">
                    <div className="text-violet-950 text-xs font-normal font-default">$ {budget * referrerReward / 100}</div>
                </div>
            </div>
            <div className="grid grid-cols-6 w-full">
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">Referee</div>
                </div>
                <div className="col-span-1">
                    <div className="text-zinc-500 text-xs font-normal font-default">{100 - campaignOwnerReward - referrerReward}%</div>
                </div>
                <div className="col-span-2">
                    <div className="text-zinc-500 text-xs font-normal font-default">≈ $ {Math.floor(budget * (100 - campaignOwnerReward - referrerReward) / refereeTarget * 100) / 10000} per claim</div>
                </div>
                <div className="col-span-1">
                    <div className="text-violet-950 text-xs font-normal font-default">$ {budget * (100 - campaignOwnerReward - referrerReward) / 100}</div>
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
                <div className="text-zinc-500 text-sm font-normal font-default">Network Fee (USD)</div>
                <div className="text-violet-950 text-sm font-normal font-default">$ {budget * NETWORK_FEE_PERCENT / 100}</div>
            </div>
        </div>
        <div className="flex flex-col gap-y-2 py-2">
            <div className="flex justify-between py-2">
                <div className="text-zinc-500 text-sm font-bold font-default">Total Amount (USD)</div>
                <div className="text-violet-950 text-sm font-bold font-default">$ {Number(budget) + Number(budget * NETWORK_FEE_PERCENT / 100)}</div>
            </div>
            <div className="flex justify-between">
                <div className="text-zinc-500 text-sm font-bold font-default">Token (SUI)</div>
                <div className="text-violet-950 text-sm font-bold font-default">≈ {Math.floor((Number(budget) + Number(budget * NETWORK_FEE_PERCENT / 100)) / suiUSDMIST * SUI_MIST * 100) / 100} SUI</div>
            </div>
        </div>
    </div>
    )
}   