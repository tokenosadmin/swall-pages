import { ArrowLeftIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import { ravenAtom } from "atoms"
import { getProfileKV } from "client"
import BottomNav from "components/nav/BottomNav"
import { useAtom } from "jotai"
import { useState, Fragment } from "react"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next"
import { useEffect } from "react"
import { useRouter } from "next/router"
import { CONTACT_MY_ROUTE } from "const"
import ExploreContactItem from "components/explore-contact-item"
import { getNostrKV } from "client/nostr"

const tabs = [
    {id: 0, name: 'In Swall'},
    {id: 1, name: 'Not In Swall'},
    {id: 2, name: 'Others'}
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


export default withZkLoginSessionRequired( ({session, multisigAddress, existingProfile}
    : {session: any, multisigAddress: string, existingProfile: any}  ) => {
    
        const [raven] = useAtom(ravenAtom)
        const [profiles, setProfiles] = useState<any[]>([])
        const [loading, setLoading] = useState<boolean>(true)
        const [activeIndex, setActiveIndex] = useState(0);
        const [search, setSearch] = useState(false);
        const router = useRouter()

        useEffect(() => {
           // console.log('in test fetchAllProfiles')
            raven?.fetchAllProfiles().then(profiles => {
                setProfiles(profiles)
                //console.log('in test fetchAllProfiles ' + JSON.stringify(profiles))
            })
            setLoading(false)
        }, [raven])

        if (loading) {
            return <div>Loading...</div>
        }
    
        return (
            <div className="w-screen h-auto px-2">
                <div className="flex justify-between items-center px-2 py-2">
                    <div onClick={() => window.location.replace(`${CONTACT_MY_ROUTE}`)} className="text-sky text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug">Explore Contacts</div>
                    <div className="text-sky text-sm font-bold font-default leading-snug">
                        <MagnifyingGlassIcon className="w-6 h-6"/>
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
                                {tab.id == 0 && 
                                // (
                                    // <div className="flex flex-col h-auto px-2 overflow-auto">
                                        <div>
                                            {profiles && profiles.map(p => (
                                                <ExploreContactItem key={p.id} exploredProfile={p} multisigAddress={multisigAddress} myProfile={existingProfile}/>
                                            ))}
                                        </div>
                                    // </div>)
                                }
                                {tab.id == 1 && (
                                    <div className="flex flex-col h-auto px-2 overflow-auto">
                                         
                                    </div>
                                )}
                                {tab.id == 2 && (
                                    <div className="flex flex-col h-auto px-2 overflow-auto">
                                        
                                    </div>
                                )}
                            </TabPanel>
                        ))}
                    </TabPanels>
                </TabGroup>
                <BottomNav index={0} user={null} />
            </div>
        )
})