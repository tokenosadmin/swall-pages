import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
 


export default async function handler (
  request: NextApiRequest,
  response: NextApiResponse,
) {

    const { cursor, count } = request.body;
    let result: any[] = []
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
    result.push(froms) 
    const toPattern = `*:${request.body.myAddress}:dm`;
    const tos = await kvclient.scan(cursor, {match: toPattern, count: count, type: 'string'});
    result.push(tos) 
    // Filter out keys where both from and to addresses are the same as myAddress
    const filteredResult = result.map(res => res[1].filter((key: string) => {
        const parts = key.split(':');
        return !(parts[0] === request.body.myAddress && parts[1] === request.body.myAddress);
    }));

    result = [result[0][0], filteredResult.flat()];
    console.log('result ' + JSON.stringify(result))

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

 
    return response.status(200).json(result);
}
