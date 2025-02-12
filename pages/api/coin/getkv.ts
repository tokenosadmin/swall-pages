

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const coin = await kvclient.get(`${request.body.typeName}`);
    //console.log('in coin getkv', coin)
 
  return response.status(200).json(coin);
}