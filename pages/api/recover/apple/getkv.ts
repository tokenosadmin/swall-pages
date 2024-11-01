

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { APPLE_SUFFIX, EMAIL1_SUFFIX, MAIN_SUFFIX, RECOVERY_SUFFIX } from 'const';
import { withZkLoginUserRequired } from 'lib/zklogin/server/pages';
import { sui } from 'lib/api/shinami';

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
    const data = await kvclient.get(`${request.body.iss}:${request.body.aud}:${request.body.sub}:${APPLE_SUFFIX}`);
    console.log('in recover apple getkv', JSON.stringify(data))
    return response.status(200).json(data);
}