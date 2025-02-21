



import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CAMPAIGN_REFERRALS_SUFFIX, CAMPAIGN_SUFFIX, CLAIM_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  console.log('request.body in claim mutatekv', request.body)
  const data = await kvclient.set(`${request.body.myAddress}:${request.body.campaign_event_id}:${CLAIM_SUFFIX}`, request.body.referee_address);
 
  return response.status(200).json({ data });
}