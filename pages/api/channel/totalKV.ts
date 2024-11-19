import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHANNEL_SUFFIX } from 'const';
import { sui } from 'lib/api/shinami';
import { withZkLoginUserRequired } from 'lib/zklogin/server/pages';
import { console } from 'inspector';
 


export default async function handler (
  request: NextApiRequest,
  response: NextApiResponse,
) {

    console.log('in channel totalKV')

    const keys = await kvclient.keys(`*:${request.body.channel_event_id}:license:total`);
    let total = keys.length
    // Sort keys by date (assuming keys contain timestamp in format)
    const sortedKeys = keys.sort((a, b) => {
      const aTimestamp = a.split(':').pop(); // Get timestamp from key
      console.log('in sort aTimestamp ' + aTimestamp)
      const bTimestamp = b.split(':').pop();
      console.log('in sort bTiemstam' + bTimestamp)
      return Number(bTimestamp) - Number(aTimestamp); // Sort descending
    });
    console.log('in channel totalKV' + sortedKeys)

    // Get first 30 keys
    const paginatedKeys = sortedKeys.slice(0, 30);

 
    return response.status(200).json({total, paginatedKeys});
}
