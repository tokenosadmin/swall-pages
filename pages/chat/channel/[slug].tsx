import { ArrowLeftIcon, EllipsisVerticalIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import ChannelChatMessagesList from "components/channel-chat-message-list"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { LuChevronRight } from "react-icons/lu"
import ChannelChatMessageInput from "components/channel-chat-message-input";
import * as Popover from '@radix-ui/react-popover';



export default withZkLoginSessionRequired(
    ({session, slug, nostr, toAddress, fromAddress, toProfile, fromProfile}
        : {session: any, slug: string, nostr: any, toAddress: string, fromAddress: string, toProfile: any, fromProfile: any}) => {

        const { user } = session
        return (
            <div className="w-screen h-auto">
                <div className="flex justify-between items-center px-2 py-2">
                    <div onClick={() => {}} className="text-sky text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug flex items-center gap-x-2">
                        <div>Marvel Memes</div>
                    </div>
                    <div className="text-sky flex gap-x-2">
                        <MagnifyingGlassIcon className="w-6 h-6"/>
                        <Popover.Root>
                            <Popover.Trigger asChild>
                                <EllipsisVerticalIcon className="w-6 h-6"/>
                            </Popover.Trigger>
                            <Popover.Portal>
                                <Popover.Content className="bg-sky rounded-2xl px-6 py-2" side='left' align='start' alignOffset={30}>
                                    <div className="text-white font-default font-semibold text-base">Save</div>
                                    <div className="text-white font-default font-semibold text-base mt-2">Hide</div>
                                </Popover.Content>
                            </Popover.Portal>
                        </Popover.Root>
                    </div>
                </div>
                <div className="flex items-center justify-between bg-yellow px-2 py-1">
                    <div className="w-9 h-9 rounded-full border border-white bg-zinc-200"></div>
                    <div className="text-violet-950 text-base font-bold font-['Roboto'] leading-tight">
                        Rusty Russell <span className="text-zinc-500 text-sm font-normal font-default leading-tight">rusty@rusty.ozlabs.org</span>
                    </div>
                    <div className="w-8 h-8 text-violet-950 flex items-center justify-center"><LuChevronRight/></div>  
                </div>
                <div>
                    <ChannelChatMessagesList toAddress={toAddress} fromAddress={fromAddress} toProfile={toProfile} nostr={nostr} fromProfile={fromProfile}/>
                </div>
                <div className="w-screen fixed bottom-0 px-2 bg-white">
                    <ChannelChatMessageInput toAddress={toAddress} fromAddress={fromAddress} toProfile={toProfile} nostr={nostr} fromProfile={fromProfile} currentAddress={user.wallet}/>
                </div>
            </div>
        )
    }
)