



import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { NOSTR_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  const value  = await kvclient.get(`${request.body.key}`);
 

 
  return response.status(200).json(value);
}