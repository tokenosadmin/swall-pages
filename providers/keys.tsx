import React, {useEffect, useState} from 'react';
import {getKeys} from '../local-storage/index';
import {useAtom} from 'jotai';
import {keysAtom} from '../atoms/index';
import { useZkLoginSession } from 'lib/zklogin/client';
import { getMultisigKV } from 'client/multisig';
import { getNostrKV } from 'client/nostr';
import { useRouter } from 'next/router';
import RecoveryPinDrawer from 'components/recovery-pin-drawer';

const KeysProvider = (props: { children: React.ReactNode }) => {
    const [keys, setKeys] = useAtom(keysAtom);
    const {user} = useZkLoginSession();
    const router = useRouter();
    const [openPinModal, setOpenPinModal] = useState(false);
    const [existingKeys, setExistingKeys] = useState<any>(null);
    const [existingPin, setExistingPin] = useState('');
    const [decryptedPrivateKey, setDecryptedPrivateKey] = useState('');
    const redirect = router.query.redirectTo

    useEffect(() => {
       // getKeys().then(setKeys);
        const getData = async () => {
            if (user) {
                let keys = await getKeys();
                const multisigAddress = await getMultisigKV(user.wallet);
                // if (!multisigAddress) {
                //     if (redirect) {
                //         window.location.replace(`${RECOVER_ADDRESS}?redirectTo=${redirect}`);
                //     } else {
                //         window.location.replace(RECOVER_ADDRESS);
                //     }
                // }
                const nostr = await getNostrKV(multisigAddress);
                setExistingKeys(nostr);
                console.log('keys', JSON.stringify(keys))
                if (keys) {
                    if (keys.pub === nostr.pub) {
                        setKeys(keys);
                    } else {
                        console.log('keys.pub', keys.pub)
                        console.log('nostr.pub', nostr.pub)
                        setOpenPinModal(true);
                    }
                } else {
                    setOpenPinModal(true);
                }
            }
        }
        getData();
    }, [user]);
    
    const onConfirm = async (existingPin: string) => {
        if (!existingKeys) {
            alert("Please import your Nostr account first.")
            return
        }
        const encryptedPrivateKey = existingKeys.priv
        console.log('encryptedPrivateKey', encryptedPrivateKey)
        const iv = existingKeys.iv
        console.log('iv', iv)
        const publicKey = existingKeys.pub
        console.log('publicKey', publicKey)
        //if (encryptedPrivateKey && iv && decryptOtp) {
        const key = Buffer.from(
            existingPin.padEnd(32, '0')
            ).toString('base64');
        try {
            const decryptedPrivateKey = await decryptSymmetric(encryptedPrivateKey, iv, key);
            console.log('decryptedPrivateKey', decryptedPrivateKey)
            setKeys({
                pub: publicKey,
                priv: decryptedPrivateKey
            })
            setOpenPinModal(false);
            // setDecryptedPrivateKey(decryptedPrivateKey);
        } catch (error) {
            console.error("Decryption failed:", error);
            alert("Decryption failed. Please try again.");
        }
    }

    const decryptSymmetric = async (ciphertext: string, iv: string, key: string) => {
        // prepare the secret key
        const secretKey = await crypto.subtle.importKey(
            'raw',
            Buffer.from(key, 'base64'), 
            {
            name: 'AES-GCM',
            length: 256
        }, true, ['encrypt', 'decrypt']);
      
        // decrypt the encrypted text "ciphertext" with the secret key and IV
        const cleartext = await crypto.subtle.decrypt({
            name: 'AES-GCM',
            iv: Buffer.from(iv, 'base64'),
        }, secretKey, Buffer.from(ciphertext, 'base64'));
      
        // decode the text and return it
        return new TextDecoder().decode(cleartext);
    }

    const onCancel = () => {
        setOpenPinModal(false);
    }

    

    return <>
        {props.children}
        <RecoveryPinDrawer 
            recoveryOpen={openPinModal} 
            onConfirm={onConfirm} 
            onCancel={onCancel} 
            existingPin={existingPin}
            setExistingPin={setExistingPin} 
        />
    </>;
}

export default KeysProvider;
