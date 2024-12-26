

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CAMPAIGN_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

    let data: any= await kvclient.get(`${request.body.owner}:${request.body.campaign_event_id}:${CAMPAIGN_SUFFIX}:stats`)
    if (data) {
        data.totalImpressions = data.totalImpressions + 1
        await kvclient.set(`${request.body.owner}:${request.body.campaign_event_id}:${CAMPAIGN_SUFFIX}:stats`, data)
    } else {
        data = {totalImpressions: 1, totalAdImpressions: 0, totalClicks: 0, totalShares: 0}
        await kvclient.set(`${request.body.owner}:${request.body.campaign_event_id}:${CAMPAIGN_SUFFIX}:stats`, data)
    }
 
  return response.status(200).json({ data });
}