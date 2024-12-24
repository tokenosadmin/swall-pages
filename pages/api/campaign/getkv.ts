

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CAMPAIGN_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  //console.log('in getkv ' + request.body.myAddress.trim() + ' ' + request.body.event_id.trim())
  const data = await kvclient.get(`${request.body.myAddress}:${request.body.event_id}:${CAMPAIGN_SUFFIX}`);
  //const data = await kvclient.get('0xa891cf288c31c99fadfc1c028d5beccc69ab7eb2f53c81c63806bd1045705444:0d7a69c1c847401264e9529394ea3e2baed86ec251df6d9935810bc23371e291:campaign');
  //console.log('data', data)
  return response.status(200).json(data);
}