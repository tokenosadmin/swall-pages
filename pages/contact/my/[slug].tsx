import { ArrowLeftIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import { getProfileKV } from "client"
import BottomNav from "components/nav/BottomNav"
import { useState } from "react"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next"
import { useEffect } from "react"
import { useRouter } from "next/router"
import { CONTACT_EXPLORE_ROUTE, CONTACT_MY_ROUTE } from "const"
import MyContacts from "components/my-contacts"
import { RiContactsLine } from "react-icons/ri";
import { getNostrKV } from "client/nostr"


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
    : {session: any, multisigAddress: string, existingProfile: any }  ) => {
    
        const [search, setSearch] = useState<boolean>(false)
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
                <div className="grid grid-cols-3">
                    <div className="col-span-1">
                    </div>
                    <div className="col-span-1">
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
                                    <RiContactsLine className="w-5 h-5"/>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div>
                    <MyContacts multisigAddress={multisigAddress} existingProfile={existingProfile}/>
                </div>
                <BottomNav index={0} user={null} />
            </div>
        )
})