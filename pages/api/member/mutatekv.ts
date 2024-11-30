

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { LICENSE_SUFFIX, MEMBER_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

  //console.log('in member kv', JSON.stringify(request.body))
  // const license = await kvclient.get(`${request.body.multisigAddress}:${request.body.channel_event_id}:${LICENSE_SUFFIX}`);
  // if (license) {
  //   result = await kvclient.getdel(`${request.body.multisigAddress}:${request.body.channel_event_id}:${LICENSE_SUFFIX}`);
  // }  else {
  let result = await kvclient.set(`${request.body.multisigAddress}:${request.body.channel_event_id}:${MEMBER_SUFFIX}`, request.body.member);
  //}  

 
  return response.status(200).json(result);
}