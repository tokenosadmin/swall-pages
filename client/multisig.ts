import { MULTISIG_RETRIEVE_KV_ROUTE } from 'const'
import { API_HOST } from 'lib/api/move'

export const getMultisigKV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${MULTISIG_RETRIEVE_KV_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ wallet: current_address }),
    });
    //console.log('in getMultisigKV response ' + response.ok)
    // if (!response.ok) {
    //     throw new Error('Failed to retrieve multisig');
    // }
    

    const result = await response.json();
    //console.log('in getMultisigKV ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}