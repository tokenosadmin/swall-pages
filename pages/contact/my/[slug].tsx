import { ArrowLeftIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline"
import { UsersIcon } from "@heroicons/react/24/outline"
import { ravenAtom } from "atoms"
import { getProfileKV } from "client"
import BottomNav from "components/nav/BottomNav"
import { useAtom } from "jotai"
import { useState } from "react"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next"
import { useEffect } from "react"
import { useRouter } from "next/router"
import { CONTACT_MY_ROUTE } from "const"
import { BsPeople } from "react-icons/bs";
import MyContacts from "components/my-contacts"



export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };

    let multisigAddress = slug

    let profileRes = await getProfileKV(multisigAddress)
    let existingProfile = null
    if (profileRes) {
        existingProfile = profileRes
    }
    
    return { props: { multisigAddress, existingProfile } };
}


export default withZkLoginSessionRequired( ({session, multisigAddress, existingProfile}
    : {session: any, multisigAddress: string, existingProfile: any }  ) => {
    
        const [raven] = useAtom(ravenAtom)
        const [profiles, setProfiles] = useState<any[]>([])
        const [loading, setLoading] = useState<boolean>(true)
        const router = useRouter()

        // useEffect(() => {
        //    // console.log('in test fetchAllProfiles')
        //     raven?.fetchAllProfiles().then(profiles => {
        //         setProfiles(profiles)
        //         //console.log('in test fetchAllProfiles ' + JSON.stringify(profiles))
        //         setLoading(false)
        //     })


            
        // }, [raven])

        // if (loading) {
        //     return <div>Loading...</div>
        // }
    
        return (
            <div className="w-screen h-auto px-2">
                <div className="flex justify-between items-center px-2 py-2">
                    <div onClick={() => window.location.replace(`${CONTACT_MY_ROUTE}`)} className="text-sky text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug">My Contacts</div>
                    <div className="flex gap-x-2 items-center">
                        <div className="text-sky text-sm font-bold font-default leading-snug">
                            <MagnifyingGlassIcon className="w-6 h-6"/>
                        </div>
                        <div className="text-sky"><BsPeople className="w-6 h-6"/></div>
                    </div>
                </div>
                {/* <div className="bg-yellow rounded-3xl mx-5 py-2 my-4">
                    <div className="flex gap-x-2 items-end px-4">
                        <MagnifyingGlassIcon className="w-6 h-6"/>
                        <div className="text-base font-normal font-default text-purpple">search</div>
                    </div>
                </div> */}
                <div>
                    <MyContacts multisigAddress={multisigAddress} existingProfile={existingProfile}/>
                </div>
                <BottomNav index={2} user={null} />
            </div>
        )
})