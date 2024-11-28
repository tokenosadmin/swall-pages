import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'


export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {

    // if (!session.user) {
    //     return res.status(401).json({ error: "Unauthorized" });
    // }
    let result;
    try {
        if (req.method === 'POST') {
            const {
                owner, 
                digest,
                pubkey,
                event_id,
                banner,
                current_address,
                channel_name,
                channel_description,
                channel_id,  
                channel_pool_id,
                package_id,
                interval_id,
                sui_usd_price_id,
                channel_fee_id,
                price_mist,
                created_at,
                updated_at
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const tx = await prisma.channels.upsert({
                where: {
                  // Use your @@unique fields here as a composite identifier
                  digest: digest
                },
                update: {
                  // Fields to update if the account exists
                    owner, 
                    pubkey,
                    event_id,
                    banner,
                    channel_name,
                    channel_description,
                    channel_id,  
                    channel_pool_id,
                    current_address,
                    package_id,
                    interval_id,
                    sui_usd_price_id,
                    channel_fee_id,
                    price_mist,
                    updated_at
                },
                create: {
                  // Fields to create a new account if it doesn't exist
                    owner, 
                    digest,
                    pubkey,
                    event_id,
                    banner,
                    channel_name,
                    channel_description,
                    current_address,
                    channel_id,  
                    channel_pool_id,
                    package_id,
                    interval_id,  
                    sui_usd_price_id,
                    channel_fee_id,
                    price_mist,
                    created_at,    
                    updated_at 
                },
              });
              res.status(200).json(tx);
            } catch (error) {
              console.error("Failed to upsert account:", error);
              res.status(500).json({ error: "Failed to mutatedb channel" });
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