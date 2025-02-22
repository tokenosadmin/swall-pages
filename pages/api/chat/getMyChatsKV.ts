import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHAT_SUFFIX } from '~/const';


export default async function handler (
    request: NextApiRequest,
    response: NextApiResponse,
) {
    const { cursor, count, myAddress } = request.body;
    let values: any[] = []
    const pattern = `${myAddress}:*:${CHAT_SUFFIX}`;
    const chats = await kvclient.scan(cursor, {match: pattern, count: count, type: 'string'});
    console.log('chats ' + JSON.stringify(chats))
    if (chats && chats[1] && chats[1].length > 0) {
        console.log('chats ' + JSON.stringify(chats[0]))
        console.log('chats ' + JSON.stringify(chats[1]))
        for (const chat of chats[1]) {
        if (!values.includes(chat)) {
            values.push(chat);
        }
    }
  }
    return response.status(200).json({
        cursor: chats[0],
        values: values
    });
}