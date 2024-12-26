

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CAMPAIGN_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

  const data = await kvclient.set(`${request.body.myAddress}:${request.body.campaign_event_id}:${CAMPAIGN_SUFFIX}`, request.body.campaign);
 
  return response.status(200).json({ data });
}