import { ArrowLeftIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import { getProfileKV } from "client"
import BottomNav from "components/nav/BottomNav"
import { Fragment, useState } from "react"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next"
import { useEffect } from "react"
import { useRouter } from "next/router"
import { CONTACT_EXPLORE_ROUTE, CONTACT_MY_ROUTE } from "const"
import MyContacts from "components/my-contacts"
import { RiContactsLine, RiGroupLine } from "react-icons/ri";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import MyContactsRejected from "~/components/my-contacts-rejected"
import MyContactsPending from "~/components/my-contacts-pending"
import MyContactsActive from "~/components/my-contacts-active"

const tabs = [
    {id: 0, name: 'Accepted'},
    {id: 1, name: 'Pending'},
    // {id: 2, name: 'Rejected'}
]

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };

    let myAddress = slug
    let profileRes = await getProfileKV(myAddress)
    let myProfile = null
    if (profileRes) {
        myProfile = profileRes
    }
    
    return { props: { myAddress, myProfile } };
}


export default withZkLoginSessionRequired( ({session, myAddress, myProfile}
    : {session: any, myAddress: string, myProfile: any }  ) => {

        const {user} = session
    
        const [search, setSearch] = useState<boolean>(false)
        const [activeIndex, setActiveIndex] = useState<number>(0)
        const router = useRouter()

        const handleSearch = (e: any) => {
            console.log(e.target.value)
        }

        if (search) {
            return (
                <div className="w-screen flex items-center px-5 gap-x-2">
                    <div onClick={() => setSearch(false)} className="text-sky text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="w-full">
                        <input autoFocus type="text" placeholder="Search" onChange={handleSearch}
                        className="w-full h-10 rounded-md px-2 focus:outline-none text-base text-zinc-900 font-normal font-default" />
                    </div>
                </div>
            )
        }

    
    
        return (
            <div className="w-screen h-auto px-2">
                <div className="grid grid-cols-5 py-2">
                    <div className="col-span-1">
                    </div>
                    <div className="col-span-3">
                        <div className="flex justify-center items-center">
                            <div className="text-sky text-lg font-bold font-default leading-snug">My Contacts</div>
                        </div>
                    </div>
                    <div className="col-span-1">
                        <div className="flex items-center justify-end">
                            <div className="flex gap-x-2 items-center">
                                <div onClick={() => setSearch(true)} className="text-sky text-sm font-bold font-default leading-snug">
                                    <MagnifyingGlassIcon className="w-6 h-6"/>
                                </div>
                                <div onClick={() => window.location.replace(`${CONTACT_EXPLORE_ROUTE}`)}  className="text-sky">
                                    <RiGroupLine className="w-5 h-5"/>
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
                                        <MyContactsActive myAddress={myAddress} myProfile={myProfile} user={user}/>
                                    </div>)
                                }
                                {tab.id == 1 && (
                                    <div className="flex flex-col h-auto px-2 overflow-auto">
                                        <MyContactsPending myAddress={myAddress} myProfile={myProfile} user={user}/>
                                    </div>
                                )}
                                {/* {tab.id == 2 && (
                                    <div className="flex flex-col h-auto px-2 overflow-auto">
                                        <MyContactsRejected myAddress={myAddress} myProfile={myProfile} user={user}/>
                                    </div>
                                )} */}
                            </TabPanel>
                        ))}
                    </TabPanels>
                </TabGroup>
                {/* <div>
                    <MyContacts myAddress={myAddress} myProfile={myProfile} user={user}/>
                </div> */}
                <BottomNav index={0} user={null} />
            </div>
        )
})