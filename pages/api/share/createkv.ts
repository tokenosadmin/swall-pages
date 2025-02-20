


import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { CHANNEL_SUFFIX, SHARE_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  try { 
    console.log('in share createkv ' + request.body.myAddress + ':' + request.body.identifier + ':' + request.body.shareID + ':' + SHARE_SUFFIX)
    const data = await kvclient.set(`${request.body.myAddress}:${request.body.identifier}:${request.body.shareID}:${SHARE_SUFFIX}`, request.body.originalLink);
    return response.status(200).json(data);
  } catch (error) {
    console.error("Failed to create share KV:", error);
    return response.status(500).json({ error: "Failed to create share KV" });
  }
}
