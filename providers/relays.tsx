import { relaysInUseAtom, relaysRecommendedAtom } from "atoms";
import { getInUseRelaysKV, getRecommendedRelaysKV, mutateInUseRelaysKV, mutateRecommendedRelaysKV } from "client";
import { getMultisigKV } from "client/multisig";
import { DEFAULT_RECOMMENDED_RELAYS, DEFAULT_RELAYS } from "const";
import { useAtom } from "jotai";
import { useZkLoginSession } from "lib/zklogin/client";
import { getRelays } from "local-storage";
import { useEffect, useState } from "react";



const RelaysProvider = (props: { children: React.ReactNode }) => {
    const [relaysInUse, setRelaysInUse] = useAtom(relaysInUseAtom);
    const [relaysRecommended, setRelaysRecommended] = useAtom(relaysRecommendedAtom);
    const {user} = useZkLoginSession();

    useEffect(() => {
        const getData = async () => {
            if (user) {
                const multisigAddress = await getMultisigKV(user.wallet);
                const relaysInUse = await getInUseRelaysKV(multisigAddress);
                if (relaysInUse) {   
                    setRelaysInUse(relaysInUse);
                    // let defaultRelays = Object.keys(relays).filter((relay: any) => relays[relay].status === 'DEFAULT')
                    // setDefaultRelays(defaultRelays)
                    // let recommendedRelays: any[] = Object.keys(relays).filter((relay: any) => relays[relay].status === 'RECOMMEND')
                    // setRecommendedRelays(recommendedRelays)
                    // let inUseRelays: any[] = Object.keys(relays).filter((relay: any) => relays[relay].status === 'IN_USE')
                    // setInUseRelays(inUseRelays)
                } else {
                    await mutateInUseRelaysKV(DEFAULT_RELAYS, multisigAddress);
                }
                const relaysRecommended = await getRecommendedRelaysKV(multisigAddress);
                if (relaysRecommended) {
                    setRelaysRecommended(relaysRecommended);
                } else {
                    await mutateRecommendedRelaysKV(DEFAULT_RECOMMENDED_RELAYS, multisigAddress);
                }
            }
        }
        getData();
    }, [user])

    return (
        <div>
            {props.children}
        </div>
    )
}

export default RelaysProvider;