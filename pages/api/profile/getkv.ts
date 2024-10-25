

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { PROFILE_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  const profile = await kvclient.get(`${request.body.multisig}:${PROFILE_SUFFIX}`);
 
 
  return response.status(200).json({ profile });
}
