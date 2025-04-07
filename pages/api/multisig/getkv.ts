

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { MULTISIG_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

  console.log('request.body', request.body);
  const multisig = await kvclient.get(`${request.body.wallet}:${MULTISIG_SUFFIX}`);
  console.log('multisig', multisig);

 
  return response.status(200).json(multisig);
}