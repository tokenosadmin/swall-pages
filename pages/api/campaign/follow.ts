import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'


export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {

    let result;
    try {
        if (req.method === 'POST') {
            const {
              campaign_id,
              campaign_post_id,
              campaign_event_id,
              follower_address,
              current_address,
              campaign_owner_address
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const tx = await prisma.campaign_follows.upsert({
                where: {
                  // Use your @@unique fields here as a composite identifier
                    identifier: {
                        follower_address: follower_address,
                        campaign_event_id: campaign_event_id,
                        status: "INACTIVE"
                    }
                },
                update: {
                  // Fields to update if the account exists
                    campaign_id,
                    campaign_post_id,
                    campaign_event_id,
                    follower_address,
                    current_address,
                    campaign_owner_address,
                    status: "ACTIVE"
                },
                create: {
                  // Fields to create a new account if it doesn't exist
                    campaign_id,
                    campaign_post_id,
                    campaign_event_id,
                    follower_address,
                    current_address,
                    campaign_owner_address,
                    status: "ACTIVE"
                },
              });
              res.status(200).json(tx);
            } catch (error) {
              console.error("Failed to follow campaign:", error);
              res.status(500).json({ error: "Failed to follow campaign" });
            }
        } else {
            // Handle any other HTTP methods
            res.setHeader('Allow', ['POST']);
            res.status(405).end(`Method ${req.method} Not Allowed`);
        }
        res.status(200).json( result )
      } catch (err) {
        res.status(500).json({ err })
      }
}