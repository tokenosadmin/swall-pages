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
    onRefundWalletChange, refundWallet }: 
    {budget: any, onBudgetChange: (value: string) => void, refereeTarget: any, onRefereeTargetChange: (value: string) => void, 
    campaignOwnerReward: any, onCampaignOwnerRewardChange: (value: string) => void, 
    referrerReward: any, onReferrerRewardChange: (value: string) => void, 
    onRefundWalletChange: (value: any) => void, refundWallet: any }) {
    
   // const [budget, setBudget] = useState<any>('');
   // const [refereeTarget, setRefereeTarget] = useState<any>('');
   // const [campaignOwnerReward, setCampaignOwnerReward] = useState<any>('');
   // const [referrerReward, setReferrerReward] = useState<any>('');
   // const [refundWallet, setRefundWallet] = useState<string>('');
    const [refundWalletInput, setRefundWalletInput] = useState('test');
    
    const handleRefundWalletChange = (e: any, value: any) => {
        // if (value) {
        //     console.log('in handleRefundWalletChange in campaign-budget', value);
        //     //setRefundWallet(value.code);
        //     onRefundWalletChange(value);
        // } else {
        //    // setRefundWallet('');
        //     console.log('in handleRefundWalletChange no value');
        //     onRefundWalletChange('');
        // }
        console.log('in handleRefundWalletChange in campaign-budget', value);
        onRefundWalletChange(value);
    }

    const handleRefundWalletInputChange = (e: any, value: any) => {
        console.log('in handleRefundWalletInputChange in campaign-budget', value);
        // if (value !== 'undefined') {
        //     setRefundWalletInput(value);
        // } else {
        //     setRefundWalletInput('');
        // }
        console.log('in handleRefundWalletInputChange in campaign-budget', e);
        setRefundWalletInput(value);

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
            <div className="mt-4">
                <div className='flex gap-x-1'>
                    <div className="rounded-full justify-center items-center gap-x-2 inline-flex">
                        <div className="text-violet-950 text-sm font-normal font-default">Refund To Alternate Wallet</div>
                        <div className="text-violet-950 text-xs font-normal font-default"> (Refunds cannot be reversed)</div>
                    </div>
                    {/* <div className='text-red-600'>*</div> */}
                </div>
                <Autocomplete
                    id="refund-wallet-select"
                    sx={{
                        width: '100%',
                        borderRadius: 3,
                        padding: 1,
                        backgroundColor: 'rgb(113 113 122 / 0.3)',
                        outline: 'none',
                        '& .MuiInput-underline:before': {
                            borderBottom: 'none'
                        },
                        '& .MuiInput-underline:after': {
                            borderBottom: 'none'  
                        },
                        '& .MuiInput-underline:hover:not(.Mui-disabled):before': {
                            borderBottom: 'none'
                        }
                    }}
                    value={refundWallet}
                    onChange={handleRefundWalletChange}
                    inputValue={'test'}
                    onInputChange={handleRefundWalletInputChange}
                    options={CHANNELS}
                    autoHighlight
                    getOptionLabel={(option) => option.label}
                    renderOption={(props, option) => {
                        const { key, ...optionProps } = props;
                        return (
                        <Box
                            key={key}
                            component="li"
                            sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                            {...optionProps}
                        >
                            {/* <img
                            loading="lazy"
                            width="20"
                            srcSet={`https://flagcdn.com/w40/${option.code.toLowerCase()}.png 2x`}
                            src={`https://flagcdn.com/w20/${option.code.toLowerCase()}.png`}
                            alt=""
                            /> */}
                            {option.label} ({option.code})
                        </Box>
                        );
                    }}
                    renderInput={(params) => (
                        <TextField
                        {...params}
                        // label="Choose a country"
                        slotProps={{
                            htmlInput: {
                            ...params.inputProps,
                            autoComplete: 'new-password', // disable autocomplete and autofill
                            },
                        }}
                        variant="standard"
                        />
                    )}
                />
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