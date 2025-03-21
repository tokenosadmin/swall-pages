

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CLAIM_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  console.log('in claim getkv ' + request.body.claimerAddress + ' ' + request.body.campaign_event_id)
  const data = await kvclient.get(`${request.body.claimerAddress}:${request.body.campaign_event_id}:${CLAIM_SUFFIX}`);
  console.log('data', data)
  return response.status(200).json(data);
}