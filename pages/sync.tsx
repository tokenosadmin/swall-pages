
import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import { getMultisigKV } from "client/multisig";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { fetchPost } from "client";
import { sui } from "lib/api/shinami";
import Loading from "components/loading";


export default withZkLoginSessionRequired( ({ session } : { session: any }) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const router = useRouter()
    const asPath = router.asPath
    const [loading, setLoading] = useState(true);
    const [multisigAddress, setMultisigAddress] = useState<string>('');

    useEffect(() => {
        const checkMultisig = async () => {
            const multisig = await getMultisigKV(user.wallet);
            console.log('multisig', JSON.stringify(multisig))
            if(multisig) {
                setMultisigAddress(multisig)
            } else {
                router.push(`/redirect?redirectTo=${asPath}`);
            }
        }
        checkMultisig();
    }, [])

    const sync = async () => {
        await fetchPost('/api/cron', { address: multisigAddress, hasNextFromAddress: true, 
            hasNextToAddress: true })

        // loop until no more transactions
        let hasNextFrom = true
        let hasNextTo = true
        while (hasNextFrom || hasNextTo) {
            let { txs, hasNextFromAddress, hasNextToAddress } = await fetchPost('/api/cron', { address: multisigAddress, 
                hasNextFromAddress: hasNextFrom, hasNextToAddress: hasNextTo })
            // loop txs to get transaction blocks
            for (let tx of txs) {
                let txBlock = await sui.getTransactionBlock({ digest: tx.digest })
                // save transaction to db
                await fetchPost('/api/transaction', { tx: txBlock })
            }
            hasNextFrom = hasNextFromAddress
            hasNextTo = hasNextToAddress
        }
    }


    if (loading) {
        return <Loading text="Syncing..." />
    }


    return (
        <div>
            <button onClick={() => {
                sync()
            }}>Sync</button>
        </div>
    );   
})