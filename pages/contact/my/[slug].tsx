import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { Fragment } from "react"
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import { useState } from "react";


const tabs = [
    {id: 0, name: 'Direct'},
    // {id: 2, name: 'Assets', component: <MyAssets/>, url: '/profile/asset'},
    {id: 1, name: 'Channel'},
    {id: 2, name: 'Post'}
]

export default withZkLoginSessionRequired(
    ({session}: {session: any}) => {
        const [activeIndex, setActiveIndex] = useState(0);

        return (
        <div>
            <TabGroup defaultIndex={activeIndex}>
                <div className="w-full px-5">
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
                                    {/* {tokens && tokens.map(t => (
                                        <div className="flex items-center shadow-lg px-2 py-4 justify-between mt-2">
                                            <div className="flex gap-x-2 items-center">
                                                <img src='/images/sui.png' alt={t.name} className="w-9 h-9 rounded-full" />
                                                <div className="text-sm font-bold font-default text-purpple">{t.name}</div>
                                            </div>
                                                <div className="text-sm font-normal font-default text-purpple">{t.network}</div>
                                            <div className="flex flex-col items-center">
                                                <div className="text-sm font-bold font-defaul text-purpple">${(price * balance / SUI_MIST).toFixed(2)}</div>
                                                <div className="text-sm font-normal font-defaul">{balance/SUI_MIST}</div>
                                            </div>
                                        </div>)
                                        )} */}
                                </div>)
                            }
                            {tab.id == 1 && (
                                <div className="h-screen  px-2">
                                    <div className="grid grid-cols-2 gap-4">
                                            {/* {channels && channels.map(t => (
                                                <div className="w-44 h-auto shadow-lg">
                                                    <div className="bg-yellow w-44 h-32">

                                                    </div>
                                                    <div className="text-base font-semibold font-default text-purpple">{t.name}</div>
                                                    <div className="text-sm font-normal font-default text-purpple">{t.members} members</div>
                                                    <div className="text-sm font-normal font-default text-purppl">{t.license} licenses</div>
                                                </div>
                                                )
                                            )} */}
                                    </div>
                                </div>
                            )}
                            {tab.id == 2 && (
                                <div className="h-screen  px-2">
                                    <div className="grid grid-cols-2 gap-4">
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
                                </div>
                            )}
                        </TabPanel>
                    ))}
                </TabPanels>
            </TabGroup>
        </div>)
    }
)