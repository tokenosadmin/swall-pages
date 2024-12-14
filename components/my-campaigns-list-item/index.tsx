import { HiEllipsisHorizontal } from "react-icons/hi2";
import { IoGiftOutline } from "react-icons/io5";
import { FaChevronRight } from "react-icons/fa";
import * as Popover from '@radix-ui/react-popover';
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { CAMPAIGN_DETAILS_ROUTE, CAMPAIGN_POST_ROUTE } from "const";

export default function MyCampaignsListItem({campaign}: {campaign: any}) {

    return (
    <div className="px-2" onClick={() => window.location.replace(`${CAMPAIGN_POST_ROUTE}/${campaign.event_id}/${campaign.owner}`)}>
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
                <div className="w-9 h-9 bg-sky rounded-full mt-4 mr-2 flex items-center justify-center">
                    <FaChevronRight className="w-4 h-4 text-white"/>
                </div>
            </div>
        </div>

    </div>
    )
}   