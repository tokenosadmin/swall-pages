import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import { LuPlus, LuTv } from "react-icons/lu"
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import Select, { SelectChangeEvent } from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { CAMPAIGN_CREATE_ROUTE } from "const";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import { useState, Fragment } from "react";
import BottomNav from "components/nav/BottomNav";
import MyCampaignsList from "components/my-campaigns-list";
import ExploreCampaignsList from "components/explore-campaigns-list";
import MarketCreateDrawer from "components/market-create-drawer";


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    let myAddress = slug
    return { props: { myAddress } };
}

const adTabs = [
    {id: 0, name: 'My Campaigns'},
    {id: 1, name: 'Explore Campaigns'},
]

const productTabs = [
    {id: 0, name: 'My Products'},
    {id: 1, name: 'Explore Products'},
]

const loyaltyTabs = [
    {id: 0, name: 'My Assets'},
    {id: 1, name: 'Explore Assets'},
]

export default withZkLoginSessionRequired( ({ session, myAddress } : {session: any, myAddress: string}) => {
    const router = useRouter()
    const {user} = session
    const [activeIndex, setActiveIndex] = useState(0);

    const [market, setMarket] = useState('AD_CAMPAIGN')

    const handleMarketChange = (event: SelectChangeEvent) => {
        setMarket(event.target.value as string)
    }

    const [createOpen, setCreateOpen] = useState(false)

    const handleCreateOpen = (open: boolean) => {
        setCreateOpen(open)
    }

    return (
        <div>
            <div className="bg-white w-screen h-auto">
                <div className="grid grid-cols-3 p-2">
                    <div className="text-sky text-sm font-bold font-default leading-snug">
                        {/* <ArrowLeftIcon className="w-6 h-6"/> */}
                    </div>
                    <div className="flex justify-center">
                        <div className="text-sky text-lg font-bold font-default leading-snug">
                            {market == 'AD_CAMPAIGN' && 'Campaigns'}
                            {market == 'PRODUCT_CAMPAIGN' && 'Products'}
                            {market == 'LOYALTY_CAMPAIGN' && 'Assets'}
                        </div>
                    </div>
                    <div className="flex justify-end gap-x-2">
                        <MagnifyingGlassIcon className="w-6 h-6 text-sky"/>
                        <LuPlus onClick={() => {window.location.replace(`${CAMPAIGN_CREATE_ROUTE}/${myAddress}`)}} className="w-6 h-6 text-sky hover:text-sky/60"/>  
                        <MarketCreateDrawer createOpen={createOpen} onCreateChange={(open: boolean) => handleCreateOpen(open)}/>
                    </div>
                </div>
                <div className="mt-4 px-2">
                    <Select
                        labelId="demo-simple-select-label"
                        id="demo-simple-select"
                        value={market}
                        label="Select a action"
                        onChange={handleMarketChange}
                        defaultValue="AD_CAMPAIGN"
                        sx={{
                            '& .MuiOutlinedInput-notchedOutline': {
                                border: 'none'
                            },
                            '&:focus': {
                                outline: 'none'
                            },
                            backgroundColor: 'rgb(113 113 122 / 0.3)',
                            borderRadius: 3,
                            width: '100%'
                        }}
                        >
                        <MenuItem value={'AD_CAMPAIGN'}>Ad Campaign</MenuItem>
                        <MenuItem value={'PRODUCT_CAMPAIGN'}>Product Campaign</MenuItem>
                        <MenuItem value={'LOYALTY_CAMPAIGN'}>Loyalty Campaign</MenuItem>
                    </Select>
                </div>
                {market == 'AD_CAMPAIGN' && <TabGroup defaultIndex={activeIndex}>
                    <div className="w-full px-2">
                        <TabList className='grid grid-cols-2 bg-gray-200 mt-4 w-full rounded-lg'>
                            {adTabs.map((tab) => (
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
                        {adTabs.map((tab) => (
                            <TabPanel key={tab.id}>
                                {tab.id == 0 && (
                                    <div className="flex flex-col h-auto overflow-auto">
                                        <div className="pb-20">
                                            <MyCampaignsList myAddress={myAddress} user={user}/>
                                        </div>
                                    </div>)
                                }
                                {tab.id == 1 && (
                                    <div className="flex flex-col h-auto px-2 overflow-auto">
                                        <div className="pb-20">
                                            <ExploreCampaignsList myAddress={myAddress} user={user}/>
                                        </div>
                                    </div>
                                )}
                            </TabPanel>
                        ))}
                    </TabPanels>
                </TabGroup>
                }
                {market == 'PRODUCT_CAMPAIGN' && <TabGroup defaultIndex={activeIndex}>
                    <div className="w-full px-2">
                        <TabList className='grid grid-cols-2 bg-gray-200 mt-4 w-full rounded-lg'>
                            {productTabs.map((tab) => (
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
                        {productTabs.map((tab) => (
                            <TabPanel key={tab.id}>
                                {tab.id == 0 && (
                                    <div className="flex flex-col h-auto overflow-auto">
                                        {/* <ChannelOverviewMemberList myAddress={myAddress}/> */}
                                    </div>)
                                }
                                {tab.id == 1 && (
                                    <div className="flex flex-col h-auto px-2 overflow-auto">
                                        {/* <ChannelOverviewLicenseList myAddress={myAddress}/> */}
                                    </div>
                                )}
                            </TabPanel>
                        ))}
                    </TabPanels>
                </TabGroup>}
                {market == 'LOYALTY_CAMPAIGN' && <TabGroup defaultIndex={activeIndex}>
                    <div className="w-full px-2">
                        <TabList className='grid grid-cols-2 bg-gray-200 mt-4 w-full rounded-lg'>
                            {loyaltyTabs.map((tab) => (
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
                        {loyaltyTabs.map((tab) => (
                            <TabPanel key={tab.id}>
                                {tab.id == 0 && (
                                    <div className="flex flex-col h-auto overflow-auto">
                                        {/* <ChannelOverviewMemberList myAddress={myAddress}/> */}
                                    </div>)
                                }
                                {tab.id == 1 && (
                                    <div className="flex flex-col h-auto px-2 overflow-auto">
                                        {/* <ChannelOverviewLicenseList myAddress={myAddress}/> */}
                                    </div>
                                )}
                            </TabPanel>
                        ))}
                    </TabPanels>
                </TabGroup>}
            <BottomNav index={3} user={null}/>
            </div>
        </div>
    )
})