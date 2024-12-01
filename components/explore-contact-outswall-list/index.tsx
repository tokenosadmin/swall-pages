import { ravenAtom } from "atoms";
import { useEffect } from "react";
import ExploreContactOutswallItem from "components/explore-contact-outswall-item";
import { useAtom } from "jotai";
import { useState } from "react";


export default function ExploreContactOutswallList({exploredProfiles, 
    multisigAddress, myProfile}: {exploredProfiles: any, multisigAddress: string, myProfile: any}) {


    const [raven] = useAtom(ravenAtom)
    const [users, setUsers] = useState<any[]>([])
    const [loading, setLoading] = useState<boolean>(true)

    useEffect(() => {
        // console.log('in test fetchAllProfiles')
        // raven?.fetchAllProfiles().then(profiles => {
        //     setProfiles(profiles)
        //     //console.log('in test fetchAllProfiles ' + JSON.stringify(profiles))
        // })
        raven?.fetchTrendingProfiles().then(events => {
            //setProfiles(profiles)
            setUsers(events)
            //console.log('in test fetchProfilesWithKind3 ' + JSON.stringify(events))
        })
        setTimeout(() => {
            setLoading(false)
        }, 3000)
     }, [raven])

    if (loading) {
        return <div>Loading</div>
    }

    return (
        <div className="pb-20">
            {users && users.map(u => (
                <ExploreContactOutswallItem key={u.id} user={u} multisigAddress={multisigAddress} myProfile={myProfile}/>
            ))}
        </div>
    )
}