

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHAT_SUFFIX, DM_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const data = await kvclient.set(`${request.body.myAddress}:${request.body.toAddress}:${DM_SUFFIX}`, request.body.dm);

    return response.status(200).json(data);
}