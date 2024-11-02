import { RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE, RECOVERY_RETRIEVE_KV_ROUTE } from "const";
import { API_HOST } from "lib/api/move";



export const getRecoveryKV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${RECOVERY_RETRIEVE_KV_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ wallet: current_address }),
    });
    const result = await response.json();
   // console.log('in getRecoveryKV response ' + response.ok)
    //console.log('recovery ' + current_address + ' ' + JSON.stringify(result))
    return result
}

export const getMainKV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ wallet: current_address }),
    });
    const result = await response.json();
   // console.log('in getRecoveryKV response ' + response.ok)
    //console.log('recovery ' + current_address + ' ' + JSON.stringify(result))
    return result
}