

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { MAIN_SUFFIX, PRE_PROFILE_SUFFIX, RECOVERY_SUFFIX } from 'const';
import { withZkLoginUserRequired } from 'lib/zklogin/server/pages';
import { sui } from 'lib/api/shinami';

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
    console.log('in recover preprofile getkv', JSON.stringify(request.body.current_address))
    const data = await kvclient.get(`${request.body.current_address}:${PRE_PROFILE_SUFFIX}`);
    console.log('in recover preprofile getkv', JSON.stringify(data))
    return response.status(200).json(data);
}