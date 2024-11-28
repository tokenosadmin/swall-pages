

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { LICENSE_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

  let result = null
  console.log('in license kv', JSON.stringify(request.body))
  const license = await kvclient.get(`${request.body.multisigAddress}:${request.body.channel_event_id}:${LICENSE_SUFFIX}`);
  if (license) {
    result = await kvclient.getdel(`${request.body.multisigAddress}:${request.body.channel_event_id}:${LICENSE_SUFFIX}`);
  }  else {
    result = await kvclient.set(`${request.body.multisigAddress}:${request.body.channel_event_id}:${LICENSE_SUFFIX}`, request.body.license);
  }  

 
  return response.status(200).json(result);
}