import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { CAMPAIGN_DETAILS_ROUTE, CAMPAIGN_MY_CAMPAIGNS_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { HiEllipsisHorizontal } from "react-icons/hi2";
import { IoGiftOutline } from "react-icons/io5";
import * as Popover from '@radix-ui/react-popover';


export default withZkLoginSessionRequired( ({campaign}: {campaign: any}) => {

    return (
        <div className="w-screen h-auto px-2 py-2">
            <div className="grid grid-cols-3 p-2">
                <div onClick={() => window.location.replace(`${CAMPAIGN_MY_CAMPAIGNS_ROUTE}`)} 
                className="text-sky w-5 h-5 col-span-1">
                    <ArrowLeftIcon/>
                </div>
                <div className="text-sky text-lg font-bold font-default leading-snug col-span-1 flex justify-center items-center">View Stats</div>
                <div className="text-sky text-sm font-bold font-default leading-snug col-span-1"></div>
            </div>
            <div className="p-2 border border-violet-950 rounded-xl">
                <div className="h-44 bg-violet-950 rounded-xl">

                </div>
                <div className="flex justify-between mt-2 w-full">
                    <div className="text-base text-violet-950 font-bold font-default">
                        Campaign Name
                    </div>
                    <div className="text-sm text-violet-950">
                        <Popover.Root>
                            <Popover.Trigger asChild>
                                <HiEllipsisHorizontal className="w-8 h-8 text-sky"/>
                            </Popover.Trigger>
                            <Popover.Anchor/>
                            <Popover.Portal>
                                <Popover.Content className="bg-sky focus:outline-none" side='left' align='end' sideOffset={0} alignOffset={0}>
                                    <div onClick={() => window.location.replace(`${CAMPAIGN_DETAILS_ROUTE}/${campaign.event_id}/${campaign.owner}`)} 
                                    className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">
                                        View Stats
                                    </div>
                                    <div onClick={() => window.location.replace(`${CAMPAIGN_DETAILS_ROUTE}/${campaign.event_id}/${campaign.owner}`)} 
                                    className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">List</div>
                                    <div onClick={() => window.location.replace(`${CAMPAIGN_DETAILS_ROUTE}/${campaign.event_id}/${campaign.owner}`)} 
                                    className="text-white font-default font-normal text-base px-2 py-1 border-b border-white">Report</div>
                                </Popover.Content>
                            </Popover.Portal>
                        </Popover.Root> 
                    </div>
                </div>
                <div className="flex justify-between w-full">
                    <div className="flex flex-col gap-y-1">
                        <div className="text-sm text-violet-950 flex items-center gap-x-1">
                            <div className=" text-violet-950">
                                <IoGiftOutline className="w-4 h-4"/>
                            </div>
                            <div className="text-sm text-violet-950">
                                USD$ 1,000.00  <span className="text-zinc-500 text-xs">≈ (334.448 SUI) </span>
                            </div>
                        </div>
                        <div className="text-sm text-violet-950 flex items-center gap-x-1">
                            <div className="text-sm text-violet-950">
                                50% 
                            </div>
                            <div className="text-sm text-violet-950">
                                Claimed
                            </div>
                        </div>
                        <div className="flex items-center gap-x-8">
                            <div className="text-sm text-violet-950">
                                Expiry: 
                            </div>
                            <div className="text-sm text-violet-950">
                                Promotion Ended
                            </div>
                        </div>
                        <div className="text-sm text-violet-950 flex items-center gap-x-5">
                            <div className="text-sm text-violet-950">
                                Channel: 
                            </div>
                            <a className="text-sm text-sky underline">
                                Channel Name
                            </a>
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-2">
                <div className="text-base text-violet-950 font-bold font-default">
                    Summary
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Impressions</div>
                    <div className="text-sm text-violet-950 font-normal font-default">200,000 page views</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Ad Impressions</div>
                    <div className="text-sm text-violet-950 font-normal font-default">100,000 page views</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Clicks</div>
                    <div className="text-sm text-violet-950 font-normal font-default">120,000 clicks</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Referrals</div>
                    <div className="text-sm text-violet-950 font-normal font-default">120</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Referees</div>
                    <div className="text-sm text-violet-950 font-normal font-default">1400</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Link Shares</div>
                    <div className="text-sm text-violet-950 font-normal font-default">250</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Rewards Claimed</div>
                    <div className="text-sm text-violet-950 font-normal font-default">≈ USD 900.50 (450.25 SUI)</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Rewards Earned by Campaign Owner</div>
                    <div className="text-sm text-violet-950 font-normal font-default">≈ USD 157.59 (78.80 SUI)</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Rewards Earned by Referrers</div>
                    <div className="text-sm text-violet-950 font-normal font-default">≈ USD 112.56 (56.28 SUI)</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Total Rewards Earned by Referees</div>
                    <div className="text-sm text-violet-950 font-normal font-default">≈ USD 630.35 (315.18 SUI)</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Remaining Budget</div>
                    <div className="text-sm text-violet-950 font-normal font-default">≈ USD 99.50 (49.75 SUI)</div>
                </div>
                <div className="border-b border-violet-950 py-2 px-4">
                    <div className="text-sm text-zinc-500 font-normal font-default">Campaign Duration</div>
                    <div className="text-sm text-violet-950 font-normal font-default">6 days</div>
                </div>
            </div>
        </div>
    )
})