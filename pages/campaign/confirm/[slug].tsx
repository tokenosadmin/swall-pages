

import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import CampaignFeeStructure from "components/campaign-fee-structure";
import { CAMPAIGN_CREATE_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";

export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    
    const onSubmit = () => {
        console.log("submit");
    }
    
    return (
        <div className="w-screen h-auto">
            <div className="flex justify-between items-center p-2">
                <div onClick={() => window.location.replace(`${CAMPAIGN_CREATE_ROUTE}`)} className="text-sky w-5 h-5 ">
                    <ArrowLeftIcon/>
                </div>
                <div className="text-sky text-lg font-bold font-default leading-snug">Create Campaign</div>
                <div className="text-sky text-sm font-bold font-default leading-snug"></div>
            </div>
            <div className="text-violet-950 text-base font-bold font-default leading-tight px-2 mt-2">Payment Confirmation</div>
            <div className="text-violet-950 text-sm font-normal px-2 mt-2">Before proceeding, review the information to ensure everything is correct.</div>
            <div className="px-2">
                {/* <CampaignFeeStructure channelName="Channel Name" price={100}/> */}
            </div>
            <div className="flex flex-col gap-y-2 mt-4 px-2">
                <div className="text-violet-950 text-xs font-normal font-default">Note:</div>
                <div className="text-violet-950 text-xs font-normal font-default">#Percentage of reward given to the campaign owner and referrer per referee’s claim. For details, visit our support page.</div>
                <div className="text-violet-950 text-xs font-normal font-default">*Percentage of budget allocated for all referees. For details, visit our support page. </div>
            </div>
            <div className='flex justify-around w-full my-5'>
                <button onClick={onSubmit} className="w-40 h-12 px-4 py-2.5 text-white bg-sky rounded-lg justify-center items-center gap-2.5 inline-flex hover:bg-sky/80">
                    <div className="Label text-center text-white text-base font-bold font-default">Create</div>
                </button>
                <div onClick={() => window.location.replace(``)} className="w-40 h-12 px-4 py-2.5 hover:border-pupple/80 border-purpple border-2 rounded-lg justify-center items-center gap-2.5 inline-flex">
                    <div className="Label text-center text-purpple text-base font-bold font-['Roboto']">Cancel</div>
                </div>
            </div>
        </div>
    )
})