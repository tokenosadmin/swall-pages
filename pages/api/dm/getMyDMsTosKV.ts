import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
 


export default async function handler (
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const { cursor, count } = request.body;
    let values: any[] = []
    //console.log('cursor ' + cursor)
    //console.log('count ' + count)
    //let result: any[] = [];
    // const toPattern = `*:${request.body.myAddress}:dm`;
    // const fromPattern = `${request.body.myAddress}:*:dm`;
    // const tos = await kvclient.scan(cursor, {match: toPattern, count: count, type: 'string'});
    // const froms = await kvclient.scan(cursor, {match: fromPattern, count: count, type: 'string'});
    // console.log('tos ' + tos);
    // console.log('froms ' + froms);
    // result = result.concat(tos);
    // result = result.concat(froms);
    // const fromPattern = `${request.body.myAddress}:*:dm`;
    // const froms = await kvclient.scan(cursor,{match: fromPattern, count: count, type: 'string'});

    // if (froms && froms[1] && froms[1].length > 0) {
    //   console.log('froms ' + JSON.stringify(froms[0]))
    //   console.log('froms ' + JSON.stringify(froms[1]))
    //   for (const from of froms[1]) {
    //     if (!result.includes(from)) {
    //       result.push(from);
    //     }
    //   }
    // }
    const toPattern = `*:${request.body.myAddress}:dm`;
    const tos = await kvclient.scan(cursor, {match: toPattern, count: count, type: 'string'});
    
    if (tos && tos[1] && tos[1].length > 0) {
        console.log('tos ' + JSON.stringify(tos[0]))
        console.log('tos ' + JSON.stringify(tos[1]))
        for (const to of tos[1]) {
            if (!values.includes(to)) {
                values.push(to);
            }
        }
    }
    //console.log('values', JSON.stringify(values))
    // Filter out keys where both from and to addresses are the same as myAddress
    // const filteredResult = result.map(res => res[1].filter((key: string) => {
    //     const parts = key.split(':');
    //     return !(parts[0] === request.body.myAddress && parts[1] === request.body.myAddress);
    // }));
    // const myPattern = `${request.body.myAddress}:${request.body.myAddress}:dm`;
    // const my = await kvclient.scan(cursor, {match: myPattern, count: count, type: 'string'});
    // console.log('my ' + JSON.stringify(my))
    // result.push(my) 
    //console.log('result ' + JSON.stringify(result))
    // result = [result[0][0], result.flat()];
   //console.log('result ' + JSON.stringify(result))
   let result = {
    cursor: tos[0],
    values: values
   }

    return response.status(200).json(result);
}
