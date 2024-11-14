import { ravenAtom } from "atoms";
import { useEffect } from "react";
import ExploreContactOutswallItem from "components/explore-contact-outswall-item";
import { useAtom } from "jotai";
import { useState } from "react";


export default function ExploreContactOutswallList({exploredProfiles, 
    multisigAddress, myProfile}: {exploredProfiles: any, multisigAddress: string, myProfile: any}) {


    const [raven] = useAtom(ravenAtom)
    const [profiles, setProfiles] = useState<any[]>([])
    const [loading, setLoading] = useState<boolean>(true)

    useEffect(() => {
        // console.log('in test fetchAllProfiles')
        raven?.fetchAllProfiles().then(profiles => {
            setProfiles(profiles)
            //console.log('in test fetchAllProfiles ' + JSON.stringify(profiles))
        })
        setTimeout(() => {
            setLoading(false)
        }, 3000)
     }, [raven])

    if (loading) {
        return <div>Loading</div>
    }

    return (
        <div>
            {profiles && profiles.map(p => (
                <ExploreContactOutswallItem key={p.id} exploredProfile={p} multisigAddress={multisigAddress} myProfile={myProfile}/>
            ))}
        </div>
    )
}