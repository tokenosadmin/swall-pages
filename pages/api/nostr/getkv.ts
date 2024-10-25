

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { NOSTR_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  const nostr = await kvclient.get(`${request.body.multisig}:${NOSTR_SUFFIX}`);
 

 
  return response.status(200).json({ nostr });
}