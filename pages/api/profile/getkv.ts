

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { PROFILE_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  
    // let result = null
    // if (request.body.pubkey && request.body.pubkey !== '') { 
    //     result = await kvclient.get(`${request.body.multisig}:${request.body.pubkey}:${PROFILE_SUFFIX}`);
    // } else {
        const keys = await kvclient.keys(`${request.body.multisig}:${PROFILE_SUFFIX}`);
        const result = await kvclient.get(keys[0]);
   // }
 
 
  return response.status(200).json(result);
}
