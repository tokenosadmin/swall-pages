

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CLAIM_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  //console.log('in getkv ' + request.body.myAddress.trim() + ' ' + request.body.event_id.trim())
  const data = await kvclient.get(`${request.body.claimerAddress}:${request.body.campaign_event_id}:${CLAIM_SUFFIX}`);
  return response.status(200).json(data);
}