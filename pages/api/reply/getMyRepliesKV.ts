import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { REPLY_SUFFIX } from '~/const';


export default async function handler (
    request: NextApiRequest,
    response: NextApiResponse,
) {
    const { cursor, count, myAddress } = request.body;
    let values: any[] = []
    const pattern = `${myAddress}:*:${REPLY_SUFFIX}`;
    const replies = await kvclient.scan(cursor, {match: pattern, count: count, type: 'string'});
    console.log('replies ' + JSON.stringify(replies))
    if (replies && replies[1] && replies[1].length > 0) {
        console.log('replies ' + JSON.stringify(replies[0]))
        console.log('replies ' + JSON.stringify(replies[1]))
        for (const reply of replies[1]) {
        if (!values.includes(reply)) {
            values.push(reply);
        }
    }
  }
    return response.status(200).json({
        cursor: replies[0],
        values: values
    });
}