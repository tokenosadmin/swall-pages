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
    const fromPattern = `${request.body.myAddress}:*:dm`;
    const froms = await kvclient.scan(cursor,{match: fromPattern, count: count, type: 'string'});

    if (froms && froms[1] && froms[1].length > 0) {
      console.log('froms ' + JSON.stringify(froms[0]))
      console.log('froms ' + JSON.stringify(froms[1]))
      for (const from of froms[1]) {
        if (!values.includes(from)) {
          values.push(from);
        }
      }
    }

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
    //result = [result[0][0], result.flat()];
   //console.log('result ' + JSON.stringify(result))

    // let cursor = '0';
    // let keys: any[] = [];
    // let currentPage = 0;

    // let pattern = `*:${request.body.myAddress}:dm:*`;
    // let pageSize = request.body.pageSize;
    // let pageNumber = request.body.pageNumber;

    // do {
    //     const result = await kvclient.scan(cursor, {match: pattern, count: pageSize, type: 'string'});
    //     cursor = result[0];
    //     keys = keys.concat(result[1]);

    //     // Check if we have enough keys for the current page
    //     if (keys.length >= pageSize * (pageNumber + 1)) {
    //         break;
    //     }
    // } while (cursor !== '0');

    // Calculate the start and end index for the desired page
    // const start = pageSize * pageNumber;
    // const end = start + pageSize;

    // Return the keys for the desired page
    //const dms = keys.slice(start, end);

    // Get first 30 keys
   // const licneses = sortedKeys.slice(0, 30);
    let result = {
        cursor: froms[0],
        values: values
    }
 
    return response.status(200).json(result);
}
