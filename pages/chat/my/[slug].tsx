import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { Fragment } from "react"
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import { useState } from "react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import BottomNav from "components/nav/BottomNav";
import MyDMs from "components/my-chats-dm-list";
import { GetServerSideProps } from "next";
import { getProfileKV } from "client";
import MyChannelChats from "components/my-chats-channel-list";
import MyChatsReplyList from "components/my-chats-reply-list";
import { getNostrKV } from "client/nostr";


const tabs = [
    {id: 0, name: 'Direct'},
    // {id: 2, name: 'Assets', component: <MyAssets/>, url: '/profile/asset'},
    {id: 1, name: 'Channel'},
    {id: 2, name: 'Post'}
]

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };

    let multisigAddress = slug
    let nostrRes = await getNostrKV(multisigAddress)
    let profileRes = await getProfileKV(multisigAddress, nostrRes.pub)
    let existingProfile = null
    if (profileRes) {
        existingProfile = profileRes
    }
    
    return { props: { multisigAddress, existingProfile } };
}

export default withZkLoginSessionRequired(
    ({session, multisigAddress, existingProfile}: {session: any, multisigAddress: string, existingProfile: any}) => {
        const [activeIndex, setActiveIndex] = useState(0);
        const [search, setSearch] = useState(false);

        return (
        <div className="w-screen h-auto">
            <div className="grid grid-cols-3 px-2">
                <div className="col-span-1">
                </div>
                <div className="col-span-1">
                    <div className="flex justify-center items-center">
                        <div className="text-sky text-lg font-bold font-default leading-snug">My Chats</div>
                    </div>
                </div>
                <div className="col-span-1">
                    <div className="flex items-center justify-end">
                        <div className="flex gap-x-2 items-center">
                            <div onClick={() => setSearch(true)} className="text-sky text-sm font-bold font-default leading-snug">
                                <MagnifyingGlassIcon className="w-6 h-6"/>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <TabGroup defaultIndex={activeIndex}>
                <div className="w-full px-2">
                    <TabList className='grid grid-cols-3 bg-gray-200 mt-4 w-full rounded-lg'>
                        {tabs.map((tab) => (
                        <Tab as={Fragment} key={tab.id}>
                            {({ selected }) =>                         
                                <button className={ selected ? 'bg-sky text-white text-sm font-bold focus:outline-none px-4 py-1 rounded-lg' 
                                    : ' text-zinc-500 text-sm font-bold focus:outline-none px-4 py-1 leading-relaxed' }
                                    onClick={() => {
                                        setActiveIndex(tab.id)
                                    }}
                                >
                                {tab.name}
                                </button>
                            }
                        </Tab>
                        ))}
                    </TabList>
                </div>
                <TabPanels className='pt-2'>
                    {tabs.map((tab) => (
                        <TabPanel key={tab.id}>
                            {tab.id == 0 && (
                                <div className="flex flex-col h-auto px-2 overflow-auto">
                                    <MyDMs multisigAddress={multisigAddress} existingProfile={existingProfile}/>
                                </div>)
                            }
                            {tab.id == 1 && (
                                <div className="flex flex-col h-auto px-2 overflow-auto">
                                     <MyChannelChats multisigAddress={multisigAddress} existingProfile={existingProfile}/> 
                                </div>
                            )}
                            {tab.id == 2 && (
                                <div className="flex flex-col h-auto px-2 overflow-auto">
                                    <MyChatsReplyList multisigAddress={multisigAddress} existingProfile={existingProfile}/>
                                            {/* {licenses && licenses.map(t => (
                                                <div className="w-44 h-auto shadow-lg">
                                                    <div className="bg-yellow w-44 h-32">

                                                    </div>
                                                    <div className="text-base font-semibold font-default text-purpple">{t.name}</div>
                                                    <div className="text-sm font-normal font-default text-purpple">{t.current_price} Current Price</div>
                                                    <div className="text-sm font-normal font-default text-purppl">{t.bought_price} Bought Price</div>
                                                </div>
                                                )
                                            )} */}
                                </div>
                            )}
                        </TabPanel>
                    ))}
                </TabPanels>
            </TabGroup>
            <BottomNav index={1} user={null} />
        </div>)
    }
)