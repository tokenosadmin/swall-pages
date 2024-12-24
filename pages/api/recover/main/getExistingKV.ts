

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { MAIN_SUFFIX } from 'const';

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
    //console.log('in recover main getkv', JSON.stringify(user))
    const data = await kvclient.keys(`${request.body.current_address}:${MAIN_SUFFIX}`);
    //console.log('in recover main getkv', JSON.stringify(data))
    return response.status(200).json(data);
}