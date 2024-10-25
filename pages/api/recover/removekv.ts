

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { RECOVERY_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
    let result = []
    let addresses = request.body.addresses
    console.log('addresses', JSON.stringify(addresses))
    for (let address of addresses) {
        let deleted = await kvclient.getdel(`${address}:${RECOVERY_SUFFIX}`)
        result.push(deleted)
    }

  return response.status(200).json({ result });
}