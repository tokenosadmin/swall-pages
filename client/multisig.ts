import { MULTISIG_RETRIEVE_KV_ROUTE } from 'const'

export const getMultisigKV = async (current_address: string) => {
    const response = await fetch(`${MULTISIG_RETRIEVE_KV_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ wallet: current_address }),
    });
    if (!response.ok) {
        throw new Error('Failed to retrieve multisig');
    }

    const result = await response.json();
    console.log('multisig ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}