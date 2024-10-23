

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHANNEL_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  //const multisig = await kvclient.get(`${request.body.wallet}_multisig`);

//  const data = await kvclient.set(`${request.body.multisigAddress}:${request.body.channelID}:${request.body.channelPoolID}:${CHANNEL_SUFFIX}`, request.body.channel);
  const data = await kvclient.set(`${request.body.multisigAddress}:${request.body.channelEventID}:${CHANNEL_SUFFIX}:buy`, request.body.channel);
 

 
  return response.status(200).json({ data });
}