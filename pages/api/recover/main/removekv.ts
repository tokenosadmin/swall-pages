

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { MAIN_SUFFIX, RECOVERY_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

    let keys = await kvclient.keys(`*:${MAIN_SUFFIX}`)
    console.log('keys', JSON.stringify(keys))
    let deleted = []
    for (let key of keys) {
        let res = await kvclient.getdel(key)
        console.log('deleted', JSON.stringify(deleted))
        deleted.push(res)
    }


  return response.status(200).json({ deleted });
}