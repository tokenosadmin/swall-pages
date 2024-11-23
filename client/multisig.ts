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
    const result = await response.json();
    return result
}