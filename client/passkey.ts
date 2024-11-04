

import { MULTISIG_RETRIEVE_KV_ROUTE, NOSTR_RETRIEVE_KV_API_ROUTE, PASSKEY_CREATE_API_ROUTE, PASSKEY_CREATE_KV_API_ROUTE, PASSKEY_RETRIEVE_KV_API_ROUTE } from 'const'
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

export const createPasskeyKV = async ( passkey: any, multisigAddress: string ) => {
    const result = await fetch(`${PASSKEY_CREATE_KV_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({ passkey, multisigAddress }),
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await result.json();
      console.log('passkey kv', data);
}

export const createPasskeyRecord = async ( displayname: string, username: string, credential: any, 
    challenge: string, multisigAddress: string, current_address: string) => {
    const result = await fetch(`${PASSKEY_CREATE_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({ displayname, username, credential, challenge, multisigAddress, current_address: current_address }),
        headers: {
          "Content-Type": "application/json",
        },
      });
      //console.log('result', result);
      const data = await result.json();
      console.log('passkey record', data);
      return data
}