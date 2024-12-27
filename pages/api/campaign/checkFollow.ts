import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'


export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {

    let result;
    try {
        if (req.method === 'POST') {
            const {
              campaign_event_id,
              follower_address,
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
                let result = false
                const tx = await prisma.campaign_follows.findUnique({
                    where: {
                        identifier: {
                            follower_address: follower_address,
                            campaign_event_id: campaign_event_id,
                            status: "ACTIVE"
                        }
                    }
                });
                if (tx) {
                    result = true
                }
               // console.log('follow status', campaign_event_id, follower_address, result)
                res.status(200).json(result);
            } catch (error) {
              console.error("Failed to check follow campaign:", error);
              res.status(500).json({ error: "Failed to check follow campaign" });
            }
        } else {
            // Handle any other HTTP methods
            res.setHeader('Allow', ['POST']);
            res.status(405).end(`Method ${req.method} Not Allowed`);
        }
        res.status(200).json( result )
      } catch (err) {
        res.status(500).json(err)
      }
}