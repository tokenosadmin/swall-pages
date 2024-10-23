

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { MULTISIG_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  const multisig = await kvclient.get(`${request.body.wallet}:${MULTISIG_SUFFIX}`);
 

 
  return response.status(200).json({ multisig });
}