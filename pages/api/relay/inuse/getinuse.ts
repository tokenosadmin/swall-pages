

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { SETTINGS_IN_USE_RELAY_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  const relays = await kvclient.get(`${SETTINGS_IN_USE_RELAY_SUFFIX}`);
 


  return response.status(200).json(relays);
}