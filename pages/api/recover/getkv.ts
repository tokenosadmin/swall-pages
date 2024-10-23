

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { RECOVERY_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  const recovery = await kvclient.get(`${request.body.wallet}:${RECOVERY_SUFFIX}`);
 

 
  return response.status(200).json({ recovery });
}