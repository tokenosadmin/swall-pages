

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { PASSKEY_SUFFIX, PROFILE_SUFFIX, RECOVERY_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  //const multisig = await kvclient.get(`${request.body.wallet}_multisig`);

  const data = await kvclient.set(`${request.body.multisigAddress}:${request.body.pubkey}:${PROFILE_SUFFIX}`, request.body.profile);
 

 
  return response.status(200).json({ data });
}