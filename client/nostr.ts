import { MULTISIG_RETRIEVE_KV_ROUTE, NOSTR_CREATE_KV_API_ROUTE, NOSTR_RETRIEVE_KV_API_ROUTE } from 'const'
import { API_HOST } from 'lib/api/move'

export const getNostrKV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${NOSTR_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ multisig: current_address }),
    });
    // console.log('in getMultisigKV response ' + response.ok)
    // if (!response.ok) {
    //     throw new Error('Failed to retrieve multisig');
    // }
    

    const result = await response.json();
    //console.log('nostr ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}

export const createNostrKV = async ( multisigAddress: string, nostr: any ) => {
    const result = await fetch(`${NOSTR_CREATE_KV_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({ nostr, multisigAddress }),
        headers: {
            "Content-Type": "application/json",
        },
        });
        const data = await result.json();
        console.log('data', JSON.stringify(data))
        return data
}