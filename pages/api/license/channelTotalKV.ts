import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { MEMBER_SUFFIX } from 'const';
 

export default async function handler (
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const keys = await kvclient.keys(`*:${request.body.channel_event_id}:${MEMBER_SUFFIX}:total`);
    let total = keys.length
 
  return response.status(200).json({total, keys});
}
