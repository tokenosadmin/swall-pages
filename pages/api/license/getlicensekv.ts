

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHANNEL_SUFFIX, LICENSE_SUFFIX, MULTISIG_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  const license = await kvclient.get(`${request.body.myAddress}:${request.body.eventID}:${LICENSE_SUFFIX}`);
 

 
  return response.status(200).json(license);
}