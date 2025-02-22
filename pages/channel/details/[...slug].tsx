import React,{ Fragment, useEffect, useState } from "react";
import { checkCreatorRole, checkLicenseHolderRole, checkMemberRole, checkShareKeyExistsKV, createShareKV, getChannelKV, getLicenseByChannel, getLicenseTotalKV, getMemberTotalKV, getProfileKV } from "client";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { ArrowLeftIcon, EllipsisVerticalIcon, MagnifyingGlassIcon} from "@heroicons/react/24/outline";
import { IoShareSocialOutline } from "react-icons/io5";
import { AiOutlinePlus } from "react-icons/ai";
import { FaBookmark, FaPlus, FaRegBookmark } from "react-icons/fa6";
import * as Popover from '@radix-ui/react-popover';
import { GetServerSideProps } from "next"
import { useRouter } from "next/router";
import { TbLicense } from "react-icons/tb";
import { HiMiniUserGroup } from "react-icons/hi2";
import ChannelActions from "components/channel-actions-details";
import ChannelPriceHistoryList from "components/channel-price-history-list";
import { CHANNEL_CREATE_ROUTE, CHANNEL_CREATOR_BIO_ROUTE, CHANNEL_DETAILS_ROUTE, CHANNEL_OVERVIEW_ROUTE } from "const";
import Loading from "components/loading";
import ShareDrawer from "components/share-drawer";
import { customAlphabet } from 'nanoid'
import { API_HOST, SHARE_HOST } from "lib/api/move";
import { truncate } from "utils/truncate";
import BottomNav from "~/components/nav/BottomNav";

export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let channel_id = slug[0]
    let owner = slug[1]
    let myAddress = slug[2]

    let license = null
    let channel = await getChannelKV(owner, channel_id)
    // if (!channel) {
    //     return { 
    //         redirect: {
    //             destination: '/channelNotFound',
    //             permanent: false,
    //         },
    //     }
    // }
    let myProfile = await getProfileKV(myAddress)
    // if (!profile) {
    //     return { 
    //         redirect: {
    //             destination: '/addressNotFound',
    //             permanent: false,
    //         },
    //     }
    // }
    let memberTotal = await getMemberTotalKV(channel_id)
    let licenseTotal = await getLicenseTotalKV(channel_id)
    let licenseByChannel = await getLicenseByChannel(owner, channel_id)
    let isMember = false    
    let isCreator = false
    let isLicenseHolder = false
    if (myAddress) {
        let memberExists = await checkMemberRole(channel_id, myAddress)
        if (memberExists) {
            isMember = true
        }
        let creatorExists = await checkCreatorRole(channel_id, myAddress)
        if (creatorExists) {
            isCreator = true
        }
        let licenseHolderExists = await checkLicenseHolderRole(channel_id, myAddress)
        if (licenseHolderExists) {
            isLicenseHolder = true
        }
    }
    //console.log('in details isMember', isMember)
    //console.log('in details isLicenseHolder', isLicenseHolder)
    //console.log('in details isCreator', isCreator)
    if (licenseByChannel && licenseByChannel.length > 0) {
        license= licenseByChannel[0]
    }

    return { props: { channel: channel, memberTotal: memberTotal, 
        licenseTotal: licenseTotal, license: license, isMember: isMember, isLicenseHolder: isLicenseHolder, 
        isCreator: isCreator, myProfile: myProfile } };
}


export default withZkLoginSessionRequired( ({session, channel, memberTotal, licenseTotal, license, 
    isMember, isLicenseHolder, isCreator, myProfile} 
    : {session: any, channel: any, memberTotal: any, licenseTotal: any, 
        license: any, isMember: boolean, isLicenseHolder: boolean, isCreator: boolean, myProfile: any}) => {
        const { user, localSession } = session
        const [shareOpen, setShareOpen] = useState(false)
        const [loading, setLoading] = useState(true)
        const [link, setLink] = useState<string>('')
        const [socialLinks, setSocialLinks] = useState<any>([])
        const router = useRouter()

        // console.log('in channel actions details isMember', isMember)
        // console.log('in channel actions details isCreator', isCreator)
        // console.log('in channel actions details isLicenseHolder', isLicenseHolder)

        useEffect(() => {
            const getData = async () => {
                //console.log('in getData ' + JSON.stringify(user))
                try {
                    if (user.wallet) {
                        // let multisigAddress = await getMultisigKV(user.wallet)
                        // if (multisigAddress) {
                        //     setMyAddress(multisigAddress)
                        // }
                        // let nostr = await getNostrKV(multisigAddress)
                        // if (nostr) {
                        //     setNostr(nostr)
                        // }
                        // let myProfile = await getProfileKV(multisigAddress)
                        // if (myProfile) {
                        //     setMyProfile(myProfile)
                        // }
                        // let isCreator = await fetchPost(CHECK_CREATOR_ROLE_API_ROUTE, {channel_event_id: channel.event_id, owner: multisigAddress})
                        // if (isCreator) {
                        //     setIsCreator(true)
                        // }
                        // let isLicenseHolder = await fetchPost(CHECK_LICENSE_ROLE_API_ROUTE, {channel_event_id: channel.event_id, owner: multisigAddress})
                        // if (isLicenseHolder) {
                        //     setIsLicenseHolder(true)
                        // }
                        // let isMember = await fetchPost(CHECK_MEMBER_ROLE_API_ROUTE, {channel_event_id: channel.event_id, owner: multisigAddress})
                        // if (isMember) {
                        //     setIsMember(true)
                        // }
                        let channelSocials = JSON.parse(channel.social_links)
                        console.log('channelSocials', channelSocials.length)
                        if (channelSocials.length > 0) {
                            setSocialLinks(channelSocials)
                        }
                    }
                } catch(err) {
                    console.log(err)
                }
            }
            getData()
            setLoading(false)
        }, [user.wallet])
    

        const handleShareClick = async () => {
           // console.log('in handle share click')
            let originalLink = `${API_HOST}${CHANNEL_DETAILS_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`
            let sharedLink = ''
            let keyExists = await checkShareKeyExistsKV(myProfile.multisig_address, channel.event_id)
            if (keyExists && keyExists.length > 0) {
                let key = keyExists[0]
                console.log('key', key)
                if (key) {
                    let code = key.split(':')[2]
                    sharedLink = `${SHARE_HOST}/${code}`
                    setLink(sharedLink)
                    let result = await createShareKV(myProfile.multisig_address, channel.event_id, code, originalLink)
                    console.log('result', result)
                    setShareOpen(true)
                }
            } else {
                const nanoid = customAlphabet(
                    '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
                    6
                )
                let shareID = nanoid()
                sharedLink = `${SHARE_HOST}/${shareID}`
                let result = await createShareKV(myProfile.multisig_address, channel.event_id, shareID, originalLink)
                console.log('result', result)
                setLink(sharedLink)
                setShareOpen(true)
            }
        }

        if (loading) {
            return (
                <Loading text="Loading channel..." />
            )
        }

        return (
            <div className="w-screen h-auto">
                <div className="grid grid-cols-5 p-2">
                    <div onClick={() => window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}`)} 
                    className="text-white text-sm font-bold font-default leading-snug col-span-1">
                        <ArrowLeftIcon className="w-6 h-6 text-sky"/>
                    </div>
                    <div className="col-span-3 flex justify-center items-center ">
                        <div className="text-sky text-lg font-bold font-default leading-snug grid-cols-1">{channel?.channel_name && truncate(channel?.channel_name, 30)}</div>
                    </div>
                    <div className="col-span-1 flex justify-end items-center gap-x-1">
                        <div className="flex items-center">
                            <div onClick={() => router.push(CHANNEL_CREATE_ROUTE)} className="flex">
                                <AiOutlinePlus className="w-6 h-6 text-sky"/>  
                            </div>
                            <div onClick={handleShareClick} className="flex">
                                <IoShareSocialOutline  className="w-5 h-5 text-sky"/>  
                            </div>
                            <ShareDrawer shareOpen={shareOpen} onShareOpenChange={setShareOpen} link={link}/>
                            <Popover.Root>
                                <Popover.Trigger asChild>
                                    <EllipsisVerticalIcon className="w-6 h-6 text-sky"/>
                                </Popover.Trigger>
                                <Popover.Portal>
                                    <Popover.Content className="bg-sky rounded-md focus:outline-none" side='left' align='start' alignOffset={30}>
                                        <div className="border-b border-white flex items-center px-2 py-1">
                                            <MagnifyingGlassIcon className="w-4 h-4 text-white"/>
                                            <div className="text-white font-default font-semibold text-base px-2 py-1">Search</div>
                                        </div>
                                        <div onClick={() => window.location.replace(`${CHANNEL_CREATOR_BIO_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)} className="text-white font-default font-semibold text-base p-2">Creator Bio</div>
                                    </Popover.Content>
                                </Popover.Portal>
                            </Popover.Root>  
                        </div>
                    </div>
                </div>
                <img src={channel.banner} className="h-40 w-full"/>
                <div className="pb-20">
                    <div className="flex flex-col h-auto px-2 overflow-aut0 bg-yellow">
                        {/* <div className="flex justify-between items-center">
                            <div className="text-lg font-bold font-default text-violet-950">{channel.channel_name}</div> */}
                            {/* <div className="flex gap-x-2">
                                <div className="w-5 h-5 rounded-full bg-yellow flex items-center justify-center">
                                    <ShareIcon className="text-purpple w-3 h-3 "/>
                                </div>
                                <div className="w-5 h-5 rounded-full border border-yellow flex items-center justify-center">
                                    <BookmarkIcon className="text-yellow w-3 h-3 "/>
                                </div>
                            </div> */}
                        {/* </div> */}
                        <div className="flex justify-between items-center mt-2">
                            <div className="text-lg font-bold font-default text-purpple">{channel.channel_name}</div>
                            {/* {isMember ? (
                                <div className="bg-sky w-6 h-6 rounded-full flex justify-center items-center">
                                    <FaBookmark  className="w-4 h-4 text-white"/>
                                </div>
                            ) : (
                                <div className="bg-sky w-6 h-6 rounded-full flex justify-center items-center">
                                    <FaRegBookmark  className="w-4 h-4 text-white"/>
                                </div>
                            ) } */}

                        </div>
                        <div className="flex justify-between items-center mt-2">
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
                        </div>
                        <ChannelActions isCreator={isCreator} isLicenseHolder={isLicenseHolder} isMember={isMember} channel={channel}
                        myProfile={myProfile} session={session} license={license} onLoadingChange={setLoading}/>
                    </div>
                    <div className="text-sm-bold p-2">Description</div>
                    <div className="text-sm-normal px-2 my-2">
                        {channel.channel_description}
                    </div>
                    <div className="text-sm-bold p-2">Website</div>
                    <div className="text-sm-normal px-2 my-2">
                        <a href={channel.website} target="_blank" className="underline">{channel.website}</a>
                    </div>
                    {socialLinks.length > 0 && (
                        <div className="flex flex-col">
                            <div className="text-sm-bold p-2">Social Links</div>
                            <div className="flex flex-col h-auto overflow-auto px-2">
                                {socialLinks.map((link: any) => (
                                    <div key={link.platform} className="text-sm-normal p-2 grid grid-cols-3 border-b border-zinc-200">
                                        <div className="col-span-1">
                                            {link.platform}
                                        </div>
                                        <div className="col-span-2">
                                            <a href={link.url} target="_blank" className="underline">{link.url}</a>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    <div className="flex flex-col mt-2">
                        <div className="text-sm-bold px-2">License Price(Last 30 days)</div>
                        <div className="flex flex-col h-auto overflow-auto mt-2">
                            <ChannelPriceHistoryList channel={channel}/>
                        </div>
                    </div>
                </div>
                <BottomNav index={2} user={null}/>
            </div>
        )
})  