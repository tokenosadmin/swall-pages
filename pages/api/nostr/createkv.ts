

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { NOSTR_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  //const multisig = await kvclient.get(`${request.body.wallet}_multisig`);

  const data = await kvclient.set(`${request.body.multisigAddress}:${NOSTR_SUFFIX}`, request.body.nostr);
 

 
  return response.status(200).json({ data });
}