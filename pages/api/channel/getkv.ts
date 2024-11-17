

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHANNEL_SUFFIX, MULTISIG_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  const channel = await kvclient.get(`${request.body.multisig}:${request.body.eventID}:${CHANNEL_SUFFIX}`);
 

 
  return response.status(200).json(channel);
}