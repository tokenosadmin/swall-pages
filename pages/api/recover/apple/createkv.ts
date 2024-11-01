

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { APPLE_SUFFIX, EMAIL1_SUFFIX, EMAIL2_SUFFIX, MAIN_SUFFIX, RECOVERY_SUFFIX } from 'const';
import { withZkLoginUserRequired } from 'lib/zklogin/server/pages';
import { sui } from 'lib/api/shinami';

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
    //console.log('in recover email1 createkv', JSON.stringify(request.body))
    let iss = request.body.iss;
    console.log('iss ' + iss)
    let aud = request.body.aud;
    console.log('aud ' + aud)
    let sub = request.body.sub;
    console.log('sub ' + sub)
    let newrecord = request.body.newrecord;
    console.log('newrecord ' + JSON.stringify(newrecord))
    const data = await kvclient.set(`${iss}:${aud}:${sub}:${APPLE_SUFFIX}`, 
       newrecord);
    console.log('in recover email1 createkv', JSON.stringify(data))
    return response.status(200).json({ data });
}