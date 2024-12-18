import Loading from "components/loading"
import Joi from "joi";
import { ArrowLeftIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import * as Accordion from "@radix-ui/react-accordion";
import { CAMPAIGN_MY_CAMPAIGNS_ROUTE } from "const";
import CampaignInformation from "components/campaign-information";
import { useState } from "react";
import { Moment } from "moment";
import moment from "moment";
import CampaignPostSelection from "components/campaign-post-selection";
import CampaignAdCreation from "components/campaign-ad-creation";
import CampaignBudget from "components/campaign-budget";
import { GetServerSideProps } from "next";
import CreateCampaignDrawer from "components/create-campaign-drawer";


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    let myAddress = slug
    return { props: { myAddress } };
}

export default withZkLoginSessionRequired( ({session, myAddress, nostr} 
    : {session: any, myAddress: string, nostr: any}) => {

        const [campaignName, setCampaignName] = useState('');
        const [country, setCountry] = useState<any>(null);
        const [campaignEndDate, setCampaignEndDate] = useState<Moment | null>(null);
        const [post, setPost] = useState<any>(null);
        const [channel, setChannel] = useState<string>('');
        const [adCreation, setAdCreation] = useState<boolean>(true);
        const [image, setImage] = useState<any>(null);
        const [CTAHeader, setCTAHeader] = useState<string>('');
        const [CTADescription, setCTADescription] = useState<string>('');
        const [CTAButton, setCTAButton] = useState<any>(null);
        const [destinationURL, setDestinationURL] = useState<string>('');
        const [budget, setBudget] = useState<number>(-1);
        const [refereeTarget, setRefereeTarget] = useState<number>(-1);
        const [campaignOwnerReward, setCampaignOwnerReward] = useState<number>(-1);
        const [referrerReward, setReferrerReward] = useState<number>(-1);
        const [refundWallet, setRefundWallet] = useState<any>(null);
        const [error, setError] = useState<any>(null);
        const [isOpen, setIsOpen] = useState<boolean>(false);
        const [inbalance, setInbalance] = useState<boolean>(false);
        const [errorMessage, setErrorMessage] = useState<any>(null);

        const resetError = () => {
            setError('');
            setErrorMessage('');
        }

        const handleRefundWalletChange = (value: any) => {
            setRefundWallet(value);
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
            //console.log('in handleImageChange', value);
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
            //console.log('in handleChannelChange campaign create', value);
            setChannel(value);
        }

        const handleCampaignNameChange = (value: string) => {
            setCampaignName(value);
        }

        const handleCountryChange = (value: any) => {
           // console.log('in handleCountryChange', JSON.stringify(value));
            setCountry(value);
        }

        const onSubmit = () => {
            resetError()
            //console.log('in onSubmit', JSON.stringify(channel));
            const scheme = Joi.object({
                campaignName: Joi.string().required().messages({
                    'any.required': 'campaign name any in Step 1 is required',
                    'string.empty': 'campaign name in Step 1 is required'
                }),
                campaignEndDate: Joi.any().custom((value, helpers) => {
                    if (!moment.isMoment(value) || !value.isValid()) {
                        return helpers.error('any.invalid');
                    }
                    if (value.isBefore(moment())) {
                        return helpers.error('any.before');
                    }
                    // if (value.isAfter(moment().add(1, 'year'))) {
                    //     return helpers.error('any.invalid');
                    // }
                    if (value == null) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'Campaign end date in Step 1 is required',
                    'any.invalid': 'Campaign end date in Step 1 must be a valid date',
                    'any.before': 'Campaign end date in Step 1 must be after today',
                    'any.empty': 'Campaign end date in Step 1 cannot be empty'
                }),

                post: Joi.any().custom((value, helpers) => {
                    if (value == null) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'post in Step 2 is required',
                    'any.empty': 'post in Step 2 is required'
                }),
                channel: Joi.any().custom((value, helpers) => {
                    if (value == null) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'channel in Step 2 is required',
                    'any.empty': 'channel in Step 2 is required'
                }),
                image: Joi.any().custom((value, helpers) => {
                   // console.log('in image', value);
                    if (adCreation &&value == null) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'image in Step 3 is required',
                    'any.empty': 'image in Step 3 is required'
                }),
                CTAHeader: Joi.any().custom((value, helpers) => {
                    if (adCreation && value.length == 0) {
                        return helpers.error('any.required');
                    }
                    if (value.length > 30) {
                        return helpers.error('any.invalid');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'CTA header in Step 3 is required',
                    'any.empty': 'CTA header in Step 3 is required',
                    'any.invalid': 'CTA header in Step 3 must be less than 30 characters'
                }),
                CTADescription: Joi.any().custom((value, helpers) => {
                    if (adCreation && value.length == 0) {
                        return helpers.error('any.required');
                    }
                    if (value.length > 90) {
                        return helpers.error('any.invalid');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'CTA description in Step 3 is required',
                    'any.empty': 'CTA description in Step 3 is required',
                    'any.invalid': 'CTA description in Step 3 must be less than 90 characters'
                }),
                CTAButton: Joi.any().custom((value, helpers) => {
                    if (adCreation && value == null) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'CTA button in Step 3 is required',
                    'any.empty': 'CTA button in Step 3 is required'
                }),
                destinationURL: Joi.any().custom((value, helpers) => {
                    if (adCreation && value.length == 0) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'destination URL in Step 3 is required',
                    'any.empty': 'destination URL in Step 3 is required'
                }),
                budget: Joi.any().custom((value, helpers) => {
                    console.log('in budget', !Number.isInteger(Number(value)));
                    if (!Number.isInteger(Number(value)) || Number(value) <= 0) {
                        return helpers.error('any.invalid');
                    }
                    if (Number(value) == -1) {
                        return helpers.error('any.required');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'budget in Step 4 is required',
                    'any.invalid': 'budget in Step 4 must be a positive integer'
                }),
                refereeTarget: Joi.any().custom((value, helpers) => {
                    if (!Number.isInteger(Number(value)) || Number(value) <= 0) {
                        return helpers.error('any.invalid');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'referee target in Step 4 is required',
                    'any.invalid': 'referee target in Step 4 must be a positive integer'
                }),
                campaignOwnerReward: Joi.any().custom((value, helpers) => {
                    console.log('in campaignOwnerReward', (Number(campaignOwnerReward) + Number(referrerReward)));
                    if (!Number.isInteger(Number(value)) || Number(value) < 0) {
                        return helpers.error('any.invalid');
                    }
                    if (Number(value) + Number(referrerReward) > 100) {
                        return helpers.error('any.outrange');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'campaign owner reward in Step 4 is required',
                    'any.invalid': 'campaign owner reward in Step 4 must be a positive integer',
                    'any.outrange': 'campaign owner reward in Step 4 must be less than 100'
                }),
                referrerReward: Joi.any().custom((value, helpers) => {
                    console.log('in referrerReward', Number(campaignOwnerReward) + Number(value));
                    if (!Number.isInteger(Number(value)) || Number(value) < 0) {
                        return helpers.error('any.invalid');
                    }
                    if (Number(campaignOwnerReward) + Number(value) > 100) {
                        return helpers.error('any.outrange');
                    }
                    return value;
                }).required().messages({
                    'any.required': 'referrer reward in Step 4 is required',
                    'any.invalid': 'referrer reward in Step 4 must be a positive integer',
                    'any.outrange': 'referrer reward + campaign owner reward in Step 4 must be less than 100'
                }),
            })

            const metadata = {campaignName, campaignEndDate, post, channel, 
                image, CTAHeader, CTADescription, CTAButton, destinationURL, budget, refereeTarget, 
                campaignOwnerReward, referrerReward}
            const validation = scheme.validate(metadata);

            if (validation.error) {
                setError(validation.error.details[0].path[0].toString() || '');
                setErrorMessage(validation.error.details[0].message);
                return;
            }
            setIsOpen(true);
        }

        const handleCampaignEndDateChange = (value: Moment | null) => {
            console.log('in handleCampaignEndDateChange', moment(value).format('MM/DD/YYYY'));
            setCampaignEndDate(value);
        }

        const handleAdCreationChange = (value: boolean) => {
            console.log('in handleAdCreationChange', value);
            setAdCreation(value);
        }

        const handleConfirmCancel = () => {
            setIsOpen(false);
        }

        const onConfirm = () => {
            setIsOpen(false);
        }


        return (
            <div className="w-screen h-auto">
                <div className="grid grid-cols-4 p-2">
                    <div onClick={() => window.location.replace(`${CAMPAIGN_MY_CAMPAIGNS_ROUTE}`)} 
                    className="text-sky w-5 h-5 col-span-1">
                        <ArrowLeftIcon/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-tight col-span-2">
                        <div className="flex justify-center">
                            Create Campaign
                        </div>
                    </div>
                    {/* <div className="text-sky text-sm font-bold font-default leading-tight col-span-1"></div> */}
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
                            <CampaignPostSelection onPostChange={handlePostChange} onChannelChange={handleChannelChange} myAddress={myAddress}/>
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
                            <CampaignAdCreation onImageChange={handleImageChange} 
                                onCTAHeaderChange={handleCTAHeaderChange} 
                                onCTADescriptionChange={handleCTADescriptionChange} 
                                onCTAButtonChange={handleCTAButtonChange} 
                                onDestinationURLChange={handleDestinationURLChange} 
                                onAdCreationChange={handleAdCreationChange}
                                budget={budget} refereeTarget={refereeTarget}
                                campaignOwnerReward={campaignOwnerReward} referrerReward={referrerReward}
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
                <div className="text-center text-red-600 mt-4">
                    {errorMessage}
                </div>
                <div className='flex justify-around w-full my-5'>
                    <button onClick={onSubmit} className="w-40 h-12 px-4 py-2.5 text-white bg-sky rounded-lg justify-center items-center gap-2.5 inline-flex hover:bg-sky/80">
                        <div className="Label text-center text-white text-base font-bold font-default">Create</div>
                    </button>
                    <CreateCampaignDrawer budget={budget} refereeTarget={refereeTarget} campaignOwnerReward={campaignOwnerReward} 
                    referrerReward={referrerReward} onSubmit={onConfirm} 
                    onCancel={handleConfirmCancel} 
                    inbalance={inbalance} isOpen={isOpen}/>
                    <div onClick={() => window.location.replace(CAMPAIGN_MY_CAMPAIGNS_ROUTE)} className="w-40 h-12 px-4 py-2.5 hover:border-pupple/80 border-purpple border-2 rounded-lg justify-center items-center gap-2.5 inline-flex">
                        <div className="Label text-center text-purpple text-base font-bold font-['Roboto']">Cancel</div>
                    </div>
                </div>
           </div>
        )
    })