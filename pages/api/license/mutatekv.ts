

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { LICENSE_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  //const multisig = await kvclient.get(`${request.body.wallet}_multisig`);

  // const data = await kvclient.set(`${request.body.multisigAddress}${request.body.txDigest}${LICENSE_SUFFIX}`, request.body.license);
  

  //const data = await kvclient.set(`${request.body.multisigAddress}:${request.body.licenseID}:${LICENSE_SUFFIX}`, request.body.license);
  const data = await kvclient.set(`${request.body.multisigAddress}:${request.body.eventID}:${LICENSE_SUFFIX}`, request.body.license);


 
  return response.status(200).json({ data });
}