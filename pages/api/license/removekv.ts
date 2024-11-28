import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { LICENSE_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

  let result = await kvclient.getdel(`${request.body.multisigAddress}:${request.body.channel_event_id}:${LICENSE_SUFFIX}`);
  return response.status(200).json(result);
}