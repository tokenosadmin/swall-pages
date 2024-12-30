

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHANNEL_SUFFIX, LICENSE_SUFFIX, MEMBER_SUFFIX, MULTISIG_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  const channel = await kvclient.get(`${request.body.owner}:${request.body.channel_event_id}:${MEMBER_SUFFIX}`);
 
  //console.log('in member role', channel)
 
  return response.status(200).json(channel);
}