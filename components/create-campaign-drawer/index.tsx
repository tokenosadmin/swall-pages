import CampaignFeeStructure from "components/campaign-fee-structure"
import { CAMPAIGN_CREATE_ROUTE, WALLET_HOME_ROUTE } from "const"
import { Drawer } from "vaul";



const CreateCampaignDrawer = ({budget, refereeTarget, campaignOwnerReward, referrerReward, 
    onSubmit, onCancel, inbalance, isOpen}: {budget: number, refereeTarget: number, campaignOwnerReward: number, 
        referrerReward: number, onSubmit: () => void, onCancel: () => void, inbalance: boolean, isOpen: boolean}) => {
    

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
                <div className="text-violet-950 text-base font-bold font-default leading-tight px-2 mt-2">Payment Confirmation</div>
                <div className="text-violet-950 text-sm font-normal px-2 mt-2">Before proceeding, review the information to ensure everything is correct.</div>
                <div className="px-2">
                    <CampaignFeeStructure budget={budget} refereeTarget={refereeTarget} campaignOwnerReward={campaignOwnerReward} referrerReward={referrerReward}/>
                </div>
                {inbalance && <div className="text-red-600 text-xs font-bold font-default mt-2">Your wallet doesn't have enough funds to proceed. Please top up your tokens before making a purchase.</div>}
                <div className="flex flex-col gap-y-2 mt-4 px-2">
                    <div className="text-violet-950 text-xs font-normal font-default">Note:</div>
                    <div className="text-violet-950 text-xs font-normal font-default">#Percentage of reward given to the campaign owner and referrer per referee’s claim. For details, visit our support page.</div>
                    <div className="text-violet-950 text-xs font-normal font-default">*Percentage of budget allocated for all referees. For details, visit our support page. </div>
                </div>
                <div className='flex justify-around w-full my-5'>
                    {inbalance && <button onClick={() => window.location.replace(`${WALLET_HOME_ROUTE}`)} className="w-40 h-12 px-4 py-2.5 text-white bg-sky rounded-lg justify-center items-center gap-2.5 inline-flex hover:bg-sky/80">
                        <div className="Label text-center text-white text-base font-bold font-default">Top Up</div>
                    </button>}
                    {!inbalance && <button onClick={onSubmit} className="w-40 h-12 px-4 py-2.5 text-white bg-sky rounded-lg justify-center items-center gap-2.5 inline-flex hover:bg-sky/80">
                        <div className="Label text-center text-white text-base font-bold font-default">Create</div>
                    </button>}
                    <div onClick={onCancel} className="w-40 h-12 px-4 py-2.5 hover:border-pupple/80 border-purpple border-2 rounded-lg justify-center items-center gap-2.5 inline-flex">
                        <div className="Label text-center text-purpple text-base font-bold font-['Roboto']">Cancel</div>
                    </div>
                </div>
            </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default CreateCampaignDrawer;