//import * as recover from './recover'
import { API_HOST } from 'lib/api/move';
import * as multisig from './multisig'
import { CAMPAIGN_GET_KV_API_ROUTE, CAMPAIGN_STATS_GET_KV_API_ROUTE, CAMPAIGN_STATS_TOTAL_AD_IMPRESSIONS_MUTATE_KV_API_ROUTE, CAMPAIGN_STATS_TOTAL_CLICKS_MUTATE_KV_API_ROUTE, CAMPAIGN_STATS_TOTAL_IMPRESSIONS_MUTATE_KV_API_ROUTE, CAMPAIGN_STATS_TOTAL_SHARES_MUTATE_KV_API_ROUTE, CHANNEL_GET_BY_EVENT_ID_API_ROUTE, CHANNEL_RETRIEVE_KV_API_ROUTE, CHANNEL_ROLE_CHECK, CHECK_CREATOR_ROLE_API_ROUTE, CHECK_LICENSE_ROLE_API_ROUTE, CHECK_MEMBER_ROLE_API_ROUTE, CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE, LICENSE_CAHNNEL_TOTAL_API_ROUTE, 
    LICENSE_CAHNNEL_TOTAL_KV_API_ROUTE, 
    LICENSE_GET_BY_CHANNEL_API_ROUTE,LICENSE_GET_BY_EVENT_ID_API_ROUTE, LICENSE_RETRIEVE_KV_API_ROUTE, MEMBER_CHANNEL_TOTAL_API_ROUTE, 
    MEMBER_CHANNEL_TOTAL_KV_API_ROUTE, 
    MEMBER_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE, 
    POST_GET_BY_EVENT_ID_API_ROUTE, 
    PROFILE_CREATE_API_KV_ROUTE, PROFILE_RETRIEVE_KV_API_ROUTE, 
    RECOVERY_CREATE_ROUTE, 
    RECOVERY_EMAIL1_RETRIEVE_KV_API_ROUTE, RECOVERY_EMAIL2_RETRIEVE_KV_API_ROUTE, 
    RECOVERY_EXISTING_EMAIL1_RETRIEVE_KV_API_ROUTE, 
    RECOVERY_EXISTING_EMAIL2_RETRIEVE_KV_API_ROUTE, 
    RECOVERY_EXISTING_MAIN_RETRIEVE_KV_API_ROUTE, 
    RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE, 
    RECOVERY_PRE_PROFILE_RETRIEVE_KV_API_ROUTE, 
    SETTINGS_RELAY_GET_IN_USE_KV_API_ROUTE, 
    SETTINGS_RELAY_GET_KV_API_ROUTE, SETTINGS_RELAY_GET_RECOMMEND_KV_API_ROUTE, SETTINGS_RELAY_MUTATE_IN_USE_KV_API_ROUTE, SETTINGS_RELAY_MUTATE_KV_API_ROUTE, 
    SETTINGS_RELAY_MUTATE_RECOMMEND_KV_API_ROUTE,
    SHARE_CHECK_KEY_EXISTS_KV_API_ROUTE,
    SHARE_CREATE_KV_API_ROUTE,
    SHARE_GET_KV_API_ROUTE} from 'const';
import * as passkey from './passkey'
import * as nostr from './nostr'
import { getMultisigKV } from './multisig';
import router from 'next/router';

export {
    //recover,
    multisig,
    nostr,
    passkey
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
        // console.error('in fetchPost ' + JSON.stringify(response))
        // if (!response.ok) {
        //     console.error('in fetchPost ' + JSON.stringify(response))
        //     return response.json()
        // }

        const result = await response.json();
        //console.log('result', JSON.stringify(result))
        return result
    } catch (error) {
        console.error('Error fetching post:', error);
        return error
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
    //console.log('in getChannelKV response ' + response.ok)
    const result = await response.json();
    //console.log('get Channel KV ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}

    export const getLicenseKV = async (current_address: string, channel_evnet_id: string) => {
    const response = await fetch(`${API_HOST}${LICENSE_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ myAddress: current_address, eventID: channel_evnet_id }),
    });
    //console.log('in getChannelKV response ' + response.ok)
    const result = await response.json();
    //console.log('get Channel KV ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}

export const getPreProfileKV = async (current_address: string) => {
    console.log('in getPreProfileKV ' +  current_address)
    const response = await fetch(`${API_HOST}${RECOVERY_PRE_PROFILE_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ current_address: current_address }),
    });
    //console.log('in getPreProfile response ' + JSON.stringify(response))
    const result = await response.json();
    console.log('in getPreProfileKV ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}

export const getAddressMainKV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${RECOVERY_MAIN_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ current_address: current_address }),
    });
   // console.log('in getMainKV response ' + JSON.stringify(response))
    const result = await response.json();
    // console.log('nostr ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}

export const getExistingMainKV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${RECOVERY_EXISTING_MAIN_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ current_address: current_address }),
    });
    //console.log('in getMainKV response ' + JSON.stringify(response))
    const result = await response.json();
    // console.log('nostr ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}

export const getEmail1KV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${RECOVERY_EMAIL1_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ current_address: current_address }),
    });
    //console.log('in getEmail1KV response ' + response.ok)
    const result = await response.json();
    //console.log('email1 kv ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}

export const getExistingEmail1KV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${RECOVERY_EXISTING_EMAIL1_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ current_address: current_address }),
    });
    //console.log('in getEmail1KV response ' + response.ok)
    const result = await response.json();
    //console.log('email1 kv ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}

export const getEmail2KV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${RECOVERY_EMAIL2_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ current_address: current_address }),
    });
    //console.log('in getEmail2KV response ' + response.ok)
    const result = await response.json();
    //console.log('email2 kv ' +  current_address + ' ' +  JSON.stringify(result))
    return result
}   

export const getExistingEmail2KV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${RECOVERY_EXISTING_EMAIL2_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ current_address: current_address }),
    });
    //console.log('in getEmail2KV response ' + response.ok)
    const result = await response.json();
    //console.log('email2 kv ' +  current_address + ' ' +  JSON.stringify(result))
    return result
} 

export const getProfileKV = async (current_address: string) => {
    const response = await fetch(`${API_HOST}${PROFILE_RETRIEVE_KV_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ multisig: current_address}),
    });

    const result = await response.json();
   // console.log('profile kv ' +  current_address + ' ' + pubkey + ' ' +  JSON.stringify(result))
    return result
}

export const createProfileKV = async (  multisigAddress: string, profile: any ) => {
    const result = await fetch(`${API_HOST}${PROFILE_CREATE_API_KV_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({ multisigAddress, profile }),
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await result.json();
      //console.log('profile kv', data);
      return data
}

export const mutateRelaysKV = async ( relays: any[] ) => {
    const result = await fetch(`${API_HOST}${SETTINGS_RELAY_MUTATE_KV_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({ relays }),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    console.log('mutate relays kv', data);
    return data
}

export const checkRole = async (channel_event_id: string, owner: string) => {
    // console.log('in check role ' + channel_event_id)
    // console.log('in check role ' + owner)
    const result = await fetch(`${API_HOST}${CHANNEL_ROLE_CHECK}`, {
        method: "POST",
        body: JSON.stringify({channel_event_id: channel_event_id, owner: owner}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    //console.log('mutate relays kv', data);
    return data
}

export const checkCreatorRole = async (channel_event_id: string, owner: string) => {
    // console.log('in check role ' + channel_event_id)
    // console.log('in check role ' + owner)
    const result = await fetch(`${API_HOST}${CHECK_CREATOR_ROLE_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({channel_event_id: channel_event_id, owner: owner}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    //console.log('mutate relays kv', data);
    return data
}

export const checkMemberRole = async (channel_event_id: string, owner: string) => {
    // console.log('in check role ' + channel_event_id)
    // console.log('in check role ' + owner)
    const result = await fetch(`${API_HOST}${CHECK_MEMBER_ROLE_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({channel_event_id: channel_event_id, owner: owner}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    //console.log('mutate relays kv', data);
    return data
}

export const checkLicenseHolderRole = async (channel_event_id: string, owner: string) => {
    // console.log('in check role ' + channel_event_id)
    // console.log('in check role ' + owner)
    const result = await fetch(`${API_HOST}${CHECK_LICENSE_ROLE_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({channel_event_id: channel_event_id, owner: owner}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    //console.log('mutate relays kv', data);
    return data
}

export const getInUseRelaysKV = async (myAddress: string) => {
    const result = await fetch(`${API_HOST}${SETTINGS_RELAY_GET_IN_USE_KV_API_ROUTE}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({myAddress: myAddress}),
    });
    const data = await result.json();
    //console.log('mutate relays kv', data);
    return data
}

export const getRecommendedRelaysKV = async (myAddress: string) => {
    const result = await fetch(`${API_HOST}${SETTINGS_RELAY_GET_RECOMMEND_KV_API_ROUTE}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({myAddress: myAddress}),
    });
    const data = await result.json();
    //console.log('mutate relays kv', data);
    return data
}

export const mutateInUseRelaysKV = async (relays: any, myAddress: string) => {
    const result = await fetch(`${API_HOST}${SETTINGS_RELAY_MUTATE_IN_USE_KV_API_ROUTE}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({relays: relays, myAddress: myAddress}),
    });
    const data = await result.json();
    //console.log('mutate relays kv', data);
    return data
}

export const mutateRecommendedRelaysKV = async (relays: any, myAddress: string) => {
    const result = await fetch(`${API_HOST}${SETTINGS_RELAY_MUTATE_RECOMMEND_KV_API_ROUTE}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({relays: relays, myAddress: myAddress}),
    });
    const data = await result.json();
    //console.log('mutate relays kv', data);
    return data
}

export const getMemberTotal = async (channel_event_id: string) => {
    const result = await fetch(`${API_HOST}${MEMBER_CHANNEL_TOTAL_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({channel_event_id: channel_event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
   // console.log('member total', data);
    return data
} 

export const getMemberTotalKV = async (channel_event_id: string) => {
    const result = await fetch(`${API_HOST}${MEMBER_CHANNEL_TOTAL_KV_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({channel_event_id: channel_event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
   // console.log('member total', data);
    return data
} 

export const getLicenseTotal = async (channel_event_id: string) => {
    const result = await fetch(`${API_HOST}${LICENSE_CAHNNEL_TOTAL_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({channel_event_id: channel_event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
   // console.log('license total', data);
    return data
} 

export const getLicenseTotalKV = async (channel_event_id: string) => {
    const result = await fetch(`${API_HOST}${LICENSE_CAHNNEL_TOTAL_KV_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({channel_event_id: channel_event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
   // console.log('license total', data);
    return data
}

export const checkShareKeyExistsKV = async (myAddress: string, identifier: string) => {
    const result = await fetch(`${API_HOST}${SHARE_CHECK_KEY_EXISTS_KV_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({myAddress: myAddress, identifier: identifier}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    return data
}

export const getShareKV = async (key: string,) => {
    const result = await fetch(`${API_HOST}${SHARE_GET_KV_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({key: key}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    return data
}

export const createShareKV = async (myAddress: string, identifier: string, shareID: string, originalLink: string) => {
    const result = await fetch(`${API_HOST}${SHARE_CREATE_KV_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({myAddress: myAddress, identifier: identifier, shareID: shareID, originalLink: originalLink}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    return data
}

export const getLicenseByChannel = async (multisigAddress: string, channel_event_id: string) => {
    const result = await fetch(`${API_HOST}${LICENSE_GET_BY_CHANNEL_API_ROUTE}`, {
        method: "POST",
        body: JSON.stringify({multisigAddress: multisigAddress, channel_event_id: channel_event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
   // console.log('license total', data);
    return data
}

// export const getLicenseByEventId = async (event_id: string) => {
//     const result = await fetch(`${API_HOST}${LICENSE_GET_BY_EVENT_ID_API_ROUTE}`, {
//         method: "POST",
//         body: JSON.stringify({event_id: event_id}),
//         headers: {
//           "Content-Type": "application/json",
//         },
//     });
//     const data = await result.json();
//    // console.log('license total', data);
//     return data
// }

export const getPostByEventId = async (event_id: string) => {
    const result = await fetch(`${API_HOST}${POST_GET_BY_EVENT_ID_API_ROUTE}`, {
        method: "POST",   
        body: JSON.stringify({event_id: event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    return data
}


export const getChannelByEventId = async (event_id: string) => {
    const result = await fetch(`${API_HOST}${CHANNEL_GET_BY_EVENT_ID_API_ROUTE}`, {
        method: "POST",   
        body: JSON.stringify({event_id: event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    return data
}

export const getMemberByAddressIdentifier = async (multisig_address: string, channel_event_id: string) => {
    const result = await fetch(`${API_HOST}${MEMBER_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE}`, {
        method: "POST",   
        body: JSON.stringify({multisig_address: multisig_address, channel_event_id: channel_event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    return data
}

export const getContactByAddressIdentifier = async (follower_multisig_address: string, following_multisig_address: string, status: string) => {
    const result = await fetch(`${API_HOST}${CONTACT_GET_BY_ADDRESS_IDENTIFIER_API_ROUTE}`, {
        method: "POST",   
        body: JSON.stringify({follower_multisig_address: follower_multisig_address, following_multisig_address: following_multisig_address, status: status}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    return data
}

export const getCampaignKV = async (myAddress: string, event_id: string) => {
    //console.log('in getCampaignKV ' + myAddress + ' ' + event_id)
    const result = await fetch(`${API_HOST}${CAMPAIGN_GET_KV_API_ROUTE}`, {
        method: "POST",   
        body: JSON.stringify({myAddress: myAddress, event_id: event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    return data
}

export const checkMultisigExists = async (wallet: string, redirect: string, asPath: string) => {
    const multisig = await getMultisigKV(wallet);
    console.log('in checkMultisigExists ', JSON.stringify(multisig))
    if (multisig) {
        if (window !== undefined) {
            window.location.replace(`${redirect}/${multisig}`);
        }
    } else {
        if (window !== undefined) {
            window.location.replace(`${RECOVERY_CREATE_ROUTE}?redirectTo=${asPath}`);
        }
    } 
}

export const incrementTotalImpressions = async (owner: string, campaign_event_id: string) => {
    const result = await fetch(`${API_HOST}${CAMPAIGN_STATS_TOTAL_IMPRESSIONS_MUTATE_KV_API_ROUTE}`, {
        method: "POST",   
        body: JSON.stringify({owner: owner, campaign_event_id: campaign_event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
   // console.log('incrementTotalImpressions', data)
    return data
}

export const incrementTotalAdImpressions = async (owner: string, campaign_event_id: string) => {
    const result = await fetch(`${API_HOST}${CAMPAIGN_STATS_TOTAL_AD_IMPRESSIONS_MUTATE_KV_API_ROUTE}`, {
        method: "POST",   
        body: JSON.stringify({owner: owner, campaign_event_id: campaign_event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    return data
}

export const incrementTotalClicks = async (owner: string, campaign_event_id: string) => {
    const result = await fetch(`${API_HOST}${CAMPAIGN_STATS_TOTAL_CLICKS_MUTATE_KV_API_ROUTE}`, {
        method: "POST",   
        body: JSON.stringify({owner: owner, campaign_event_id: campaign_event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    return data
}

export const incrementTotalShares = async (owner: string, campaign_event_id: string) => {
    const result = await fetch(`${API_HOST}${CAMPAIGN_STATS_TOTAL_SHARES_MUTATE_KV_API_ROUTE}`, {
        method: "POST",   
        body: JSON.stringify({owner: owner, campaign_event_id: campaign_event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    return data
}

export const getCampaignStatsKV = async (owner: string, campaign_event_id: string) => {
    const result = await fetch(`${API_HOST}${CAMPAIGN_STATS_GET_KV_API_ROUTE}`, {
        method: "POST",   
        body: JSON.stringify({owner: owner, campaign_event_id: campaign_event_id}),
        headers: {
          "Content-Type": "application/json",
        },
    });
    const data = await result.json();
    return data
}

