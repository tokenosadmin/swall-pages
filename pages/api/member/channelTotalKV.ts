import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';

export default async function handler (
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const keys = await kvclient.keys(`*:${request.body.channel}:license:total`);
    let total = keys.length
 

 
  return response.status(200).json({total, keys});
}
