import { ArrowLeftIcon, EllipsisVerticalIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import ChannelChatMessagesList from "components/channel-chat-message-list"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { LuChevronRight } from "react-icons/lu"
import ChannelChatMessageInput from "components/channel-chat-message-input";
import * as Popover from '@radix-ui/react-popover';
import { GetServerSideProps } from "next";
import { getNostrKV } from "client/nostr";
import { checkRole, fetchPost, getLicenseTotal, getLicenseTotalKV, getMemberTotal, getMemberTotalKV, getProfileKV } from "client";
import { getChannelKV } from "client";
import { getMultisigKV } from "client/multisig";
import { useEffect, useState } from "react";
import { HiMiniUserGroup } from "react-icons/hi2";
import { TbLicense } from "react-icons/tb";
import { FaBookmark } from "react-icons/fa";
import { FaRegBookmark } from "react-icons/fa";
import { CHANNEL_CREATOR_BIO_ROUTE, CHANNEL_DETAILS_ROUTE, CHECK_MEMBER_ROLE_API_ROUTE, CHECK_LICENSE_ROLE_API_ROUTE, CHECK_CREATOR_ROLE_API_ROUTE } from "const";

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };

    let channel_id = slug[0]
    let owner = slug[1]
    console.log('in channel details ' + channel_id + ' ' + owner)

    let channel = await getChannelKV(owner, channel_id)

    let memberTotal = await getMemberTotalKV(channel_id)
    let licenseTotal = await getLicenseTotalKV(channel_id)

    return { props: { owner: owner, channel: channel, 
        memberTotal: memberTotal, licenseTotal: licenseTotal } };
}


export default withZkLoginSessionRequired(
    ({session, channel, memberTotal, licenseTotal }
        : {session: any, nostr: any, channel: any, profile: any, role: any, memberTotal: any, licenseTotal: any}) => {

        const { user } = session
        const [multisigAddress, setMultisigAddress] = useState<string>('')
        const [myProfile, setMyProfile] = useState<any>(null)
        const [loading, setLoading] = useState<boolean>(true)
        const [nostr, setNostr] = useState<any>(null)
        const [isCreator, setIsCreator] = useState<boolean>(false)
        const [isLicenseHolder, setIsLicenseHolder] = useState<boolean>(false)
        const [isMember, setIsMember] = useState<boolean>(false)
        
        useEffect(() => {
            const getData = async () => {
                try {   
                    if (user.wallet) {
                        let multisigAddress = await getMultisigKV(user.wallet)
                        if (multisigAddress) {
                            setMultisigAddress(multisigAddress)
                        }
                        let nostr = await getNostrKV(multisigAddress)
                        if (nostr) {
                            setNostr(nostr)
                        }
                        let myProfile = await getProfileKV(multisigAddress, nostr.pub)
                        if (myProfile) {
                            setMyProfile(myProfile)
                        }
                        // let checkRoleRes = await checkRole(channel.event_id, multisigAddress)
                        // //console.log('in channel details ' + JSON.stringify(checkRoleRes))
                        // let role = {
                        //     isCreator: checkRoleRes?.isCreator || false ,
                        //     isLicenseHolder: checkRoleRes?.isLicenseHolder || false,
                        //     isMember: checkRoleRes?.isMember || false
                        // }
                        // setRole(role)

                        let isCreator = await fetchPost(CHECK_CREATOR_ROLE_API_ROUTE, {channel_event_id: channel.event_id, owner: multisigAddress})
                        if (isCreator) {
                            setIsCreator(true)
                        }
                        let isLicenseHolder = await fetchPost(CHECK_LICENSE_ROLE_API_ROUTE, {channel_event_id: channel.event_id, owner: multisigAddress})
                        if (isLicenseHolder) {
                            setIsLicenseHolder(true)
                        }
                        let isMember = await fetchPost(CHECK_MEMBER_ROLE_API_ROUTE, {channel_event_id: channel.event_id, owner: multisigAddress})
                        if (isMember) {
                            setIsMember(true)
                        }
                    }
                } catch (error) {
                    console.log('error in getData ' + error)
                }
            }
            getData()
            setLoading(false)
        }, [user.wallet])
        
        return (
            <div className="w-screen h-auto">
                <div className="flex justify-between items-center px-2 py-2">
                    <div onClick={() => window.location.replace(`${CHANNEL_DETAILS_ROUTE}/${channel.event_id}/${channel.owner}`)} className="text-sky text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug flex items-center gap-x-2">
                        <div>{channel.channel_name}</div>
                    </div>
                    <div className="text-sky flex gap-x-2">
                        <MagnifyingGlassIcon className="w-6 h-6"/>
                        <Popover.Root>
                            <Popover.Trigger asChild>
                                <EllipsisVerticalIcon className="w-6 h-6"/>
                            </Popover.Trigger>
                            <Popover.Portal>
                                <Popover.Content className="bg-sky rounded-md focus:outline-none" side='left' align='start' alignOffset={30}>
                                    <div onClick={() => window.location.replace(`${CHANNEL_DETAILS_ROUTE}/${channel.event_id}/${channel.owner}`)} className="border-b border-white">
                                        <div className="text-white font-default font-semibold text-base px-2 py-1">About Channel</div>
                                    </div>
                                    <div onClick={() => window.location.replace(`${CHANNEL_CREATOR_BIO_ROUTE}/${channel.event_id}/${channel.owner}`)} className="text-white font-default font-semibold text-base p-2">
                                        Creator Bio
                                    </div>
                                </Popover.Content>
                            </Popover.Portal>
                        </Popover.Root>
                    </div>
                </div>
                {/* <div className="flex items-center justify-between bg-yellow px-2 py-1">
                    <div className="w-9 h-9 rounded-full border border-white bg-zinc-200"></div>
                    <div className="text-violet-950 text-base font-bold font-['Roboto'] leading-tight">
                        Rusty Russell <span className="text-zinc-500 text-sm font-normal font-default leading-tight">rusty@rusty.ozlabs.org</span>
                    </div>
                    <div className="w-8 h-8 text-violet-950 flex items-center justify-center"><LuChevronRight/></div>  
                </div> */}
                <div className="flex justify-between items-center mt-2 p-2 bg-yellow">
                    <div className="flex items-center gap-x-2">
                        <div>
                            <HiMiniUserGroup className="w-4 h-4 text-violet-950"/>
                        </div>
                        <div className="text-violet-950 text-sm font-normal font-default leading-tight">{memberTotal} members</div>
                    </div>
                    <div className="flex items-center gap-x-2">
                        <div>
                            <TbLicense className="w-5 h-5"/>
                        </div>
                        <div className="text-violet-950 text-sm font-normal font-default leading-tight">{licenseTotal} licenses</div>
                    </div>
                    {isMember ? (
                        <div className="bg-sky w-6 h-6 rounded-full flex justify-center items-center">
                            <FaBookmark  className="w-4 h-4 text-white"/>
                        </div>
                    ) : (
                        <div className="bg-sky w-6 h-6 rounded-full flex justify-center items-center">
                            <FaRegBookmark  className="w-4 h-4 text-white"/>
                        </div>
                    ) }
                </div>
                <ChannelChatMessagesList myProfile={myProfile} channel={channel}/>
                {!isCreator && !isMember && !isLicenseHolder && <div className="text-purpple text-base font-normal font-default px-8 text-center">Join Channel</div>}
                {!isCreator && isMember && !isLicenseHolder && <div className="text-purpple text-base font-normal font-default px-8 text-center">Buy License</div>}
                {!isCreator && isMember && isLicenseHolder && 
                    <div className="w-screen fixed bottom-0 px-2 bg-white">
                        <ChannelChatMessageInput channel={channel} currentAddress={user.wallet} multisigAddress={multisigAddress} nostr={nostr}/>
                    </div>}
                {isCreator && <div className="w-screen fixed bottom-0 px-2 bg-white">
                    <ChannelChatMessageInput channel={channel} currentAddress={user.wallet} multisigAddress={multisigAddress} nostr={nostr}/>
                </div>}
            </div>
        )
    }
)