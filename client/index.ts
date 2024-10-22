//import * as recover from './recover'
import * as multisig from './multisig'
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

        if (!response.ok) {
            throw new Error('Failed to post');
        }

        const result = await response.json();
        //console.log('result', JSON.stringify(result))
        return result
    } catch (error) {
        console.error('Error creating recovery:', error);
    }
}