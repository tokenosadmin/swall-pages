import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHAT_SUFFIX } from '~/const';


export default async function handler (
    request: NextApiRequest,
    response: NextApiResponse,
  ) {

    const { cursor, count, myAddress  } = request.body;
    const pattern = `${myAddress}:*:${CHAT_SUFFIX}`;
    const result = await kvclient.scan(cursor, {match: pattern, count: count, type: 'string'});
    console.log('result ' + JSON.stringify(result))
    return response.status(200).json(result);
  }