import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
 


export default async function handler (
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const { cursor, count } = request.body;
    let result: any[] = []
    const fromPattern = `${request.body.myAddress}:*:dm`;
    const froms = await kvclient.scan(cursor,{match: fromPattern, count: count, type: 'string'});

    if (froms && froms[1] && froms[1].length > 0) {
      console.log('froms ' + JSON.stringify(froms[0]))
      console.log('froms ' + JSON.stringify(froms[1]))
      for (const from of froms[1]) {
        if (!result.includes(from)) {
          result.push(from);
        }
      }
    }
    const toPattern = `*:${request.body.myAddress}:dm`;
    const tos = await kvclient.scan(cursor, {match: toPattern, count: count, type: 'string'});
    
    if (tos && tos[1] && tos[1].length > 0) {
        console.log('tos ' + JSON.stringify(tos[0]))
        console.log('tos ' + JSON.stringify(tos[1]))
        for (const to of tos[1]) {
            if (!result.includes(to)) {
                result.push(to);
            }
        }
    }
    console.log('result', JSON.stringify(result))
    result = [result[0][0], result.flat()];

    return response.status(200).json(result);
}
