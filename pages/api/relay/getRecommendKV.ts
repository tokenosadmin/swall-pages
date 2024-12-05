

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { SETTINGS_IN_USE_RELAY_SUFFIX, SETTINGS_RECOMMEND_RELAY_SUFFIX, SETTINGS_RELAY_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  const relays = await kvclient.get(`${request.body.myAddress}:${SETTINGS_RELAY_SUFFIX}:${SETTINGS_RECOMMEND_RELAY_SUFFIX}`);
  
  //console.log('relays', JSON.stringify(relays))

 
  return response.status(200).json(relays);
}