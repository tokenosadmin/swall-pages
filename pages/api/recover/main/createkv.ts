

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { MAIN_SUFFIX, RECOVERY_SUFFIX } from 'const';
import { withZkLoginUserRequired } from 'lib/zklogin/server/pages';
import { sui } from 'lib/api/shinami';

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
    //console.log('in recover main createkv', JSON.stringify(user))
    const data = await kvclient.set(`${request.body.current_address}:${MAIN_SUFFIX}`, 
        request.body.newrecord);
    //console.log('in recover main createkv', JSON.stringify(data))
    return response.status(200).json({ data });
}