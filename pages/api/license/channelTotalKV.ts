import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { LICENSE_SUFFIX, MEMBER_SUFFIX } from 'const';
 

export default async function handler (
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const keys = await kvclient.keys(`*:${request.body.channel_event_id}:${LICENSE_SUFFIX}`);
    let total = keys.length
 
  return response.status(200).json(total);
}
