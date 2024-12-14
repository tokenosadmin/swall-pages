import Loading from "components/loading"
import { ArrowLeftIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import * as Accordion from "@radix-ui/react-accordion";
import { CAMPAIGN_CONFIRM_ROUTE, CAMPAIGN_MY_CAMPAIGNS_ROUTE } from "const";
import CampaignInformation from "components/campaign-information";
import { useState } from "react";
import { Moment } from "moment";
import moment from "moment";
import CampaignPostSelection from "components/campaign-post-selection";
import CampaignAdCreation from "components/campaign-ad-creation";
import CampaignBudget from "components/campaign-budget";


export default withZkLoginSessionRequired( ({session, myAddress, nostr} 
    : {session: any, myAddress: string, nostr: any}) => {

        const [campaignName, setCampaignName] = useState('');
        const [country, setCountry] = useState<any>(null);
        const [inputValue, setInputValue] = useState('');
        const [campaignEndDate, setCampaignEndDate] = useState<Moment | null>(null);
        const [post, setPost] = useState<any>(null);
        const [postInput, setPostInput] = useState('');
        const [channel, setChannel] = useState<string>('');
        const [channelInput, setChannelInput] = useState('');
        const [image, setImage] = useState<any>([]);
        const [CTAHeader, setCTAHeader] = useState<any>(null);
        const [CTADescription, setCTADescription] = useState<any>(null);
        const [CTAButton, setCTAButton] = useState<any>(null);
        const [destinationURL, setDestinationURL] = useState<any>(null);
        const [budget, setBudget] = useState<any>(null);
        const [refereeTarget, setRefereeTarget] = useState<any>(null);
        const [campaignOwnerReward, setCampaignOwnerReward] = useState<any>(null);
        const [referrerReward, setReferrerReward] = useState<any>(null);
        const [refundWallet, setRefundWallet] = useState<any>(null);
        const [refundWalletInput, setRefundWalletInput] = useState<any>(null);

        const handleRefundWalletChange = (value: any) => {
            setRefundWallet(value);
        }

        const handleRefundWalletInputChange = (value: any) => {
            setRefundWalletInput(value);
        }

        const handleBudgetChange = (value: any) => {    
            setBudget(value);
        }

        const handleRefereeTargetChange = (value: any) => {
            setRefereeTarget(value);
        }   

        const handleCampaignOwnerRewardChange = (value: any) => {
            setCampaignOwnerReward(value);
        }

        const handleReferrerRewardChange = (value: any) => {
            setReferrerReward(value);
        }

        const handleImageChange = (value: any) => {
            setImage(value);
        }

        const handleCTAHeaderChange = (value: any) => {
            setCTAHeader(value);
        }

        const handleCTADescriptionChange = (value: any) => {
            setCTADescription(value);
        }

        const handleCTAButtonChange = (value: any) => {
            setCTAButton(value);
        }

        const handleDestinationURLChange = (value: any) => {
            setDestinationURL(value);
        }

        const handlePostChange = (value: any) => {
            setPost(value);
        }


        const handleChannelChange = (value: any) => {
            console.log('in handleChannelChange campaign create', value);
            setChannel(value);
        }


        const handleCampaignNameChange = (value: string) => {
            setCampaignName(value);
        }

        const handleCountryChange = (value: any) => {
            console.log('in handleCountryChange', value);
            setCountry(value);
        }

        const onSubmit = () => {
            window.location.replace(`${CAMPAIGN_CONFIRM_ROUTE}`);
            console.log('onSubmit')
        }


        const handleCampaignEndDateChange = (value: Moment | null) => {
            console.log('in handleCampaignEndDateChange', moment(value).format('MM/DD/YYYY'));
            setCampaignEndDate(value);
        }

        return (
            <div className="w-screen h-auto">
                <div className="grid grid-cols-3 p-2">
                    <div onClick={() => window.location.replace(`${CAMPAIGN_MY_CAMPAIGNS_ROUTE}`)} 
                    className="text-sky w-5 h-5 col-span-1">
                        <ArrowLeftIcon/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug col-span-1">Create Campaign</div>
                    <div className="text-sky text-sm font-bold font-default leading-snug col-span-1"></div>
                </div>
                <div className="text-base font-bold text-violet-950 px-2 mt-2 font-default">Launch Your Campaign</div>
                <div className="text-violet-950 font-default font-normal p-2 text-sm">
                    <div className="pb-2">
                    Set up your campaign and start reaching your audience. Fill in the details below to create, 
                    manage, and track your campaign with real-time updates.
                    </div>
                </div>
                <Accordion.Root type="single" collapsible defaultValue="item-1">
                    <Accordion.Item value="item-1">
                        <Accordion.Header className="">
                            <Accordion.Trigger className="group w-full px-4">
                                <div className="flex py-4 px-2 justify-between items-center border-t border-violet-950 group-data-[state=closed]:bg-zinc-500/20">
                                    <div className="text-violet-950 font-default font-bold text-sm">
                                        Step 1: Campaign Information
                                    </div>
                                    <div className="text-violet-950 w-5 h-5 font-bold">
                                        <ChevronDownIcon
                                            className="text-violet10 transition-transform duration-200 ease-[cubic-bezier(0.87,_0,_0.13,_1)] group-data-[state=open]:rotate-180"
                                            aria-hidden
                                        />
                                    </div>
                                </div>
                            </Accordion.Trigger>
                        </Accordion.Header>
                        <Accordion.Content className="px-4">
                            {/* <div className="text-violet-950 font-default font-normal text-sm"> */}
                                <CampaignInformation onCampaignNameChange={handleCampaignNameChange} 
                                onCountryChange={handleCountryChange} onCampaignEndDateChange={handleCampaignEndDateChange} />
                            {/* </div> */}
                        </Accordion.Content>
                    </Accordion.Item>
                    <Accordion.Item value="item-2">
                        <Accordion.Header className="">
                            <Accordion.Trigger className="group w-full px-4">
                                <div className="flex py-4 px-2 justify-between items-center border-t border-violet-950 group-data-[state=closed]:bg-zinc-500/20">
                                    <div className="text-violet-950 font-default font-bold text-sm">
                                        Step 2: Post Selection
                                    </div>
                                    <div className="text-violet-950 w-5 h-5 font-bold">
                                        <ChevronDownIcon
                                            className="text-violet10 transition-transform duration-200 ease-[cubic-bezier(0.87,_0,_0.13,_1)] group-data-[state=open]:rotate-180"
                                            aria-hidden
                                        />
                                    </div>
                                </div>
                            </Accordion.Trigger>
                        </Accordion.Header>
                        <Accordion.Content className="px-4">
                            {/* <div className="text-violet-950 font-default font-normal text-sm">
                                Post Selection
                            </div> */}
                            <CampaignPostSelection onPostChange={handlePostChange} onChannelChange={handleChannelChange} />
                        </Accordion.Content>
                    </Accordion.Item>
                    <Accordion.Item value="item-3">
                        <Accordion.Header className="">
                            <Accordion.Trigger className="group w-full px-4">
                                <div className="flex py-4 px-2 justify-between items-center border-t border-violet-950 group-data-[state=closed]:bg-zinc-500/20">
                                    <div className="text-violet-950 font-default font-bold text-sm">
                                        Step 3: Ad Creation
                                    </div>
                                    <div className="text-violet-950 w-5 h-5 font-bold">
                                        <ChevronDownIcon
                                            className="text-violet10 transition-transform duration-200 ease-[cubic-bezier(0.87,_0,_0.13,_1)] group-data-[state=open]:rotate-180"
                                            aria-hidden
                                        />
                                    </div>
                                </div>
                            </Accordion.Trigger>
                        </Accordion.Header>
                        <Accordion.Content className="px-4">
                            {/* <div className="text-violet-950 font-default font-normal text-sm">
                                Ad Creation
                            </div> */}
                            <CampaignAdCreation onImageChange={handleImageChange} 
                                onCTAHeaderChange={handleCTAHeaderChange} 
                                onCTADescriptionChange={handleCTADescriptionChange} 
                                onCTAButtonChange={handleCTAButtonChange} 
                                onDestinationURLChange={handleDestinationURLChange} 
                            />
                        </Accordion.Content>
                    </Accordion.Item>
                    <Accordion.Item value="item-4">
                        <Accordion.Header className="">
                            <Accordion.Trigger className="group w-full px-4">
                                <div className="flex py-4 px-2 justify-between items-center border-t border-violet-950 group-data-[state=closed]:bg-zinc-500/20">
                                    <div className="text-violet-950 font-default font-bold text-sm">
                                        Step 4: Set Budget
                                    </div>
                                    <div className="text-violet-950 w-5 h-5 font-bold">
                                        <ChevronDownIcon
                                            className="text-violet10 transition-transform duration-200 ease-[cubic-bezier(0.87,_0,_0.13,_1)] group-data-[state=open]:rotate-180"
                                            aria-hidden
                                        />
                                    </div>
                                </div>
                            </Accordion.Trigger>
                        </Accordion.Header>
                        <Accordion.Content className="px-4">
                            {/* <div className="text-violet-950 font-default font-normal text-sm px-2">
                                Set Budget
                            </div> */}
                            <CampaignBudget 
                                onBudgetChange={handleBudgetChange} 
                                onRefereeTargetChange={handleRefereeTargetChange} 
                                onCampaignOwnerRewardChange={handleCampaignOwnerRewardChange} 
                                onReferrerRewardChange={handleReferrerRewardChange} 
                                onRefundWalletChange={handleRefundWalletChange} 
                            />
                        </Accordion.Content>
                    </Accordion.Item>
                </Accordion.Root>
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