//import * as recover from './recover'
import { API_HOST } from 'lib/api/move';
import * as multisig from './multisig'
import { CHANNEL_RETRIEVE_KV_API_ROUTE, PROFILE_RETRIEVE_KV_API_ROUTE } from 'const';
//import * as passkey from './passkey'

export {
    //recover,
    multisig,
   // passkey
}

export const fetchPost = async (url: string, body: any) => {
    try {
        const response = await fetch(`${url}`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            },
            body: JSON.stringify(body)
        });

        // if (!response.ok) {
        //     console.error('in fetchPost ' + JSON.stringify(response))
        //     return {ok: false}
        // }

        const result = await response.json();
        //console.log('result', JSON.stringify(result))
        return result
    } catch (error) {
        console.error('Error fetching post:', error);
    }
}

export const getChannelKV = async (current_address: string, channel_event_id: string) => {
    const response = await fetch(`${API_HOST}${CHANNEL_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ multisig: current_address, eventID: channel_event_id }),
    });
    console.log('in getChannelKV response ' + response.ok)
    // if (!response.ok) {
    //     throw new Error('Failed to retrieve channel');
    // }
    

    const result = await response.json();
    // console.log('nostr ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}

export const getProfileKV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${PROFILE_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ multisig: current_address }),
    });
    console.log('in getProfileKV response ' + response.ok)
    if (!response.ok) {
        throw new Error('Failed to retrieve multisig');
    }

    const result = await response.json();
    // console.log('nostr ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}

// export const fetchPostSetState = async (url: string, body: any, setState: () => void) => {
//     try {
//         const response = await fetch(`${url}`, {
//             method: 'POST',
//             headers: {
//             'Content-Type': 'application/json',
//             },
//             body: JSON.stringify(body)
//         });

//         if (!response.ok) {
//             throw new Error('Failed to post');
//         }

//         const result = await response.json();
//         setState()
//         //console.log('result', JSON.stringify(result))
//         return result
//     } catch (error) {
//         console.error('Error fetching post:', error);
//     }
// }