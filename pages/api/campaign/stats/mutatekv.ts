

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CAMPAIGN_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

  const data = await kvclient.set(`${request.body.owner}:${request.body.campaign_event_id}:${CAMPAIGN_SUFFIX}:stats`, 
    {totalImpressions: 0, totalAdImpressions: 0, totalClicks: 0, totalShares: 0});
 
  return response.status(200).json({ data });
}