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
            console.log('in unlist campaign ' + JSON.stringify(req.body.campaign_event_id))
        
            try {
              const tx = await prisma.campaigns.update({
                where: {
                  event_id: campaign_event_id
                },
                data: {
                  status: 'UNLISTED',
                }
              });
              console.log('campaign unlisted', tx)
              res.status(200).json(tx);
            } catch (error) {
              console.error("Failed to unlist campaign:", error);
              res.status(500).json({ error: "Failed to unlist campaign" });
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