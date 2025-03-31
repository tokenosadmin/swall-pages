

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { SHARE_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

  console.log('request.body.myAddress', request.body.myAddress)
  console.log('request.body.identifier', request.body.identifier)
  const link = await kvclient.keys(`${request.body.myAddress}:${request.body.identifier}:*:${SHARE_SUFFIX}`);
 

 
  return response.status(200).json(link);
}