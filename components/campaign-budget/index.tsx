import CampaignFeeStructure from "components/campaign-fee-structure";
import { TextField } from "@mui/material";
import Autocomplete from '@mui/material/Autocomplete';
import { Box } from "@mui/material";
import { useState } from "react";

const CHANNELS: readonly any[] = [
    {code: 'FB', label: 'Facebook'},
    {code: 'IG', label: 'Instagram'},
    {code: 'TW', label: 'Twitter'},
    {code: 'LI', label: 'LinkedIn'},
    {code: 'TI', label: 'TikTok'},
    {code: 'SC', label: 'Snapchat'},
    {code: 'YT', label: 'YouTube'},
]

export default function CampaignBudget({budget, onBudgetChange, refereeTarget, onRefereeTargetChange, 
    campaignOwnerReward, onCampaignOwnerRewardChange, referrerReward, onReferrerRewardChange, 
    }: 
    {budget: any, onBudgetChange: (value: string) => void, refereeTarget: any, onRefereeTargetChange: (value: string) => void, 
    campaignOwnerReward: any, onCampaignOwnerRewardChange: (value: string) => void, 
    referrerReward: any, onReferrerRewardChange: (value: string) => void }) {
    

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
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full">
                <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-violet-950 text-sm font-normal font-default">Budget<span className='text-red-600'>*</span></div>
                    </div>
                </div>
                <input value={budget} onChange={handleBudgetChange} 
                className="self-stretch px-3.5 py-3 bg-zinc-500/30 text-base font-normal font-default
                items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter Amount'>
                </input>
            </div>
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full mt-4">
                <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-violet-950 text-sm font-normal font-default">Rereree Target<span className='text-red-600'>*</span></div>
                    </div>
                </div>
                <input value={refereeTarget} onChange={handleRefereeTargetChange} 
                className="self-stretch px-3.5 py-3 bg-zinc-500/30 text-base font-normal font-default
                items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter number of referees'>
                </input>
            </div>
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full mt-4">
                <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-violet-950 text-sm font-normal font-default">Campaign Owner Reward Per Claim<span className='text-red-600'>*</span>(%)</div>
                    </div>
                </div>
                <input value={campaignOwnerReward} onChange={handleCampaignOwnerRewardChange} 
                className="self-stretch px-3.5 py-3 bg-zinc-500/30 text-base font-normal font-default
                items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter percentage'>
                </input>
            </div>
            <div className="h-16 flex-col justify-start items-start gap-0.5 inline-flex w-full mt-4">
                <div className='flex gap-x-1'>
                    <div className="h-5 rounded-full justify-center items-center gap-2.5 inline-flex">
                        <div className="text-violet-950 text-sm font-normal font-default">Referrer Reward Per Claim<span className='text-red-600'>*</span>(%)</div>
                    </div>
                </div>
                <input value={referrerReward} onChange={handleReferrerRewardChange} 
                className="self-stretch px-3.5 py-3 bg-zinc-500/30 text-base font-normal font-default
                items-center gap-2.5 rounded-xl inline-flex text-violet-950 outline-none" placeholder='Enter percentage'>
                </input>
            </div>
            <CampaignFeeStructure budget={budget} refereeTarget={refereeTarget}
            campaignOwnerReward={campaignOwnerReward} referrerReward={referrerReward}/>
            <div className="flex flex-col gap-y-2 mt-4">
                <div className="text-violet-950 text-xs font-normal font-default">Note:</div>
                <div className="text-violet-950 text-xs font-normal font-default">#Percentage of reward given to the campaign owner and referrer per referee’s claim. For details, visit our support page.</div>
                <div className="text-violet-950 text-xs font-normal font-default">*Percentage of budget allocated for all referees. For details, visit our support page. </div>
            </div>
        </div>
    )
}   