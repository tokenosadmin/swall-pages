

import { MULTISIG_RETRIEVE_KV_ROUTE, NOSTR_RETRIEVE_KV_API_ROUTE, PASSKEY_RETRIEVE_KV_API_ROUTE } from 'const'
import { API_HOST } from 'lib/api/move'

export const getPasskeyKV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${PASSKEY_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ multisigAddress: current_address }),
    });
    // console.log('in getMultisigKV response ' + response.ok)
    // if (!response.ok) {
    //     throw new Error('Failed to retrieve multisig');
    // }
    

    const result = await response.json();
    console.log('passkey ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}