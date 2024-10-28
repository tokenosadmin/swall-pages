

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { EMAIL2_SUFFIX, MAIN_SUFFIX, RECOVERY_SUFFIX } from 'const';
import { withZkLoginUserRequired } from 'lib/zklogin/server/pages';
import { sui } from 'lib/api/shinami';

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
    //console.log('in recover email2 getkv', JSON.stringify(user))
    const data = await kvclient.get(`${request.body.current_address}:${EMAIL2_SUFFIX}`);
    //console.log('in recover email2 getkv', JSON.stringify(data))
    return response.status(200).json({ data });
}