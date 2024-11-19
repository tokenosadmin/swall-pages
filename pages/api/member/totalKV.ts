import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';

 


export default async function handler (
  request: NextApiRequest,
  response: NextApiResponse,
) {
    //console.log('in member totalKV')
    const keys = await kvclient.keys(`*:${request.body.multisigAddress}:member:total`);
    let total = keys.length
    

    const sortedKeys = keys.sort((a, b) => {
        const aTimestamp = a.split(':').pop(); // Get timestamp from key
        console.log('in sort aTimestamp ' + aTimestamp)
        const bTimestamp = b.split(':').pop();
        console.log('in sort bTiemstam' + bTimestamp)
        return Number(bTimestamp) - Number(aTimestamp); // Sort descending
    });
    const paginatedKeys = sortedKeys.slice(0, 30);
      //console.log('in member totalKV paginated KVs ' + paginatedKeys)

  return response.status(200).json({total, paginatedKeys});
}
