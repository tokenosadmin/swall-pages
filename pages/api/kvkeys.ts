

import { kv } from '@vercel/kv';
import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { NOSTR_SUFFIX } from 'const';

export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  const keys = await kvclient.keys(`${request.body.matchkey}`);
 // kvclient.del()

  return response.status(200).json({ keys });
}

// export default async function getAllKeys(matchkey: string): Promise<number> {
//   let cursor = '0';
//   let totalCount = 0;
//   const allKeys: string[] = [];

  // do {
  //   const [nextCursor, keys ] = await kv.scan(cursor, {
  //     match: match,
  //     count: 100, // Adjust this value based on your needs
  //   });
  //   //console.log('nextCursor', nextCursor)
  //   allKeys.push(...keys);
  //   totalCount += keys.length;
  //   cursor = parseInt(nextCursor);
  // } while (cursor !== 0);
  // let res = await kv.keys(match);
  // console.log('res', res)
  // totalCount = res.length;

  //console.log('allKeys', allKeys)
  // do {
  //   const [nextCursor, keys] = await kv.scan(cursor, {
  //     match: match,
  //     count: 100, // Adjust this value based on your needs
  //   });
  //   console.log('nextCursor', nextCursor)

  //   totalCount += keys.length;
  //   cursor = nextCursor;
  // } while (cursor !== '0');

  // console.log('Total count:', totalCount);

  // return totalCount;

//   try {
//     console.log('match', matchkey)
//     const keys = await kv.keys('*');
//     const totalCount = keys.length;
//     console.log('Total count:', totalCount);
//     return totalCount;
//   } catch (error) {
//     console.error('Error in getAllKeys:', error);
//     throw error;
//   }
// }
