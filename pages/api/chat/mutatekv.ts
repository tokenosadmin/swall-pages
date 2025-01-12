

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHAT_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const data = await kvclient.set(`${request.body.myAddress}:${request.body.channel_event_id}:${CHAT_SUFFIX}`, request.body.chat);

    return response.status(200).json(data);
}