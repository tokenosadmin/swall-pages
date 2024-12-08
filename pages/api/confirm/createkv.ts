

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CONFIRM_SUFFIX, EMAIL1_SUFFIX, EMAIL2_SUFFIX, MAIN_SUFFIX, RECOVERY_SUFFIX } from 'const';
import { withZkLoginUserRequired } from 'lib/zklogin/server/pages';
import { sui } from 'lib/api/shinami';

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
    const data = await kvclient.set(`${request.body.current_address}:${CONFIRM_SUFFIX}`, new Date().toISOString());
    return response.status(200).json({ data });
}