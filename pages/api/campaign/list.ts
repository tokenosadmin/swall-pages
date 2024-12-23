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
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const tx = await prisma.campaigns.update({
                where: {
                  event_id: campaign_event_id
                },
                data: {
                  status: 'LISTED',
                }
              });
              console.log('campaign listed', tx)
              res.status(200).json(tx);
            } catch (error) {
              console.error("Failed to upsert campaign:", error);
              res.status(500).json({ error: "Failed to mutatedb campaign" });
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