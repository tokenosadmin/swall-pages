


import { sui } from "lib/api/shinami";
import prisma from "lib/prisma";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
    let result;
    try {
        if (req.method === 'POST') {
            const {
                campaign_id,
                token_mist_per_claim,
            } = req.body;
           console.log('in getFirstByTimestamp ' + JSON.stringify(req.body))

           let half_token_mist_per_claim_number = BigInt(token_mist_per_claim)  / BigInt(2)
        
            try {
                let topups: any[] = await prisma.$queryRaw`
                select * from campaign_topups 
                where CAST(remaining_amount_token_mist AS BIGINT) > ${half_token_mist_per_claim_number}
                and campaign_id = ${campaign_id}
                order by timestamp_ms LIMIT 1;`
              res.status(200).json(topups);
            } catch (error) {
              console.error("Failed to get channel by event id", error);
              res.status(500).json({ error: "Failed to get channel by event id" });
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