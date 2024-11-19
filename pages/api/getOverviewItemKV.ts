



import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { NOSTR_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  const nostr = await kvclient.get(`${request.body.keyByDay}`);
 

 
  return response.status(200).json(nostr);
}