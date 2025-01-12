

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHANNEL_SUFFIX, REPLY_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
    const data = await kvclient.set(`${request.body.myAddress}:${request.body.post_event_id}:${REPLY_SUFFIX}`, request.body.reply);
 

    return response.status(200).json(data);
}