import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHANNEL_SUFFIX } from 'const';
import { sui } from 'lib/api/shinami';
import { withZkLoginUserRequired } from 'lib/zklogin/server/pages';
 


export default async function handler (
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const keys = await kvclient.keys(`*:${request.body.channel}:license:total`);
    let total = keys.length
 

 
  return response.status(200).json({total, keys});
}
