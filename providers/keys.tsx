import React, {useEffect, useState} from 'react';
import {getKeys} from '../local-storage/index';
import {useAtom} from 'jotai';
import {keysAtom} from '../atoms/index';
import { useZkLoginSession } from 'lib/zklogin/client';
import { getMultisigKV } from 'client/multisig';
import { getNostrKV } from 'client/nostr';
import { useRouter } from 'next/router';
import RecoveryPinDrawer from 'components/input-recovery-pin-drawer';

const KeysProvider = (props: { children: React.ReactNode }) => {
    const [keys, setKeys] = useAtom(keysAtom);
    const {user} = useZkLoginSession();
    const router = useRouter();
    const [openPinModal, setOpenPinModal] = useState(false);
    const [existingKeys, setExistingKeys] = useState<any>(null);
    const redirect = router.query.redirectTo

    useEffect(() => {
       // getKeys().then(setKeys);
        const getData = async () => {
            if (user && user.wallet) {
                //console.log('in getData user', JSON.stringify(user))
                let keys = await getKeys();
                const multisigAddress = await getMultisigKV(user.wallet);
                if (multisigAddress) {
                    const nostr = await getNostrKV(multisigAddress);
                    if (nostr) {
                        setExistingKeys(nostr);
                        if (keys) {
                            if (keys.pub === nostr.pub) {
                                setKeys(keys);
                             } else {
                                setOpenPinModal(true);
                            }
                        } else {
                            setOpenPinModal(true);
                        }
                    }
                }
            }
        }
        getData();
    }, [user]);
    
    const onPinModelChange = () => {
        setOpenPinModal(false);
    }

    const onKeysChange = (keys: any) => {
        setKeys(keys)
    }

    return <>
        {props.children}
        <RecoveryPinDrawer 
            recoveryOpen={openPinModal} 
            onPinModelChange={onPinModelChange}
            existingKeys={existingKeys} 
            onKeysChange={onKeysChange}
        />
    </>;
}

export default KeysProvider;
