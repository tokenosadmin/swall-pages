import { relaysInUseAtom, relaysRecommendedAtom } from "atoms";
import { getInUseRelaysKV, getRecommendedRelaysKV, mutateInUseRelaysKV, mutateRecommendedRelaysKV } from "client";
import { getMultisigKV } from "client/multisig";
import { DEFAULT_RECOMMENDED_RELAYS, DEFAULT_RELAYS } from "const";
import { useAtom } from "jotai";
import { useZkLoginSession } from "lib/zklogin/client";
import { getInUseRelays, getRecommendedRelays } from "local-storage";
import { useEffect, useState } from "react";



const RelaysProvider = (props: { children: React.ReactNode }) => {
    const [relaysInUse, setRelaysInUse] = useAtom(relaysInUseAtom);
    const [relaysRecommended, setRelaysRecommended] = useAtom(relaysRecommendedAtom);
    const {user} = useZkLoginSession();

    useEffect(() => {
        const getData = async () => {
            if (user && user.wallet) {
                const multisigAddress = await getMultisigKV(user.wallet);
                // const inUseRelays = await getInUseRelays();
                // const recommendedRelays = await getRecommendedRelays();
                if (multisigAddress) {
                    const relaysInUse = await getInUseRelaysKV(multisigAddress);
                    if (relaysInUse) {   
                        setRelaysInUse(relaysInUse);
                    } else {
                        const inUseRelays = await mutateInUseRelaysKV(DEFAULT_RELAYS, multisigAddress);
                        setRelaysInUse(inUseRelays);
                    }
                    const relaysRecommended = await getRecommendedRelaysKV(multisigAddress);
                    if (relaysRecommended) {
                        setRelaysRecommended(relaysRecommended);
                    } else {
                        const recommendedRelays = await mutateRecommendedRelaysKV(DEFAULT_RECOMMENDED_RELAYS, multisigAddress);
                        setRelaysRecommended(recommendedRelays);
                    }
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