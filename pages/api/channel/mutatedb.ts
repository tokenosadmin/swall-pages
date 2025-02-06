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
                website,
                social_links,
                channel_id,  
                channel_pool_id,
                channel_fee_id,
                interval_id,
                channel_oracle_id,
                channel_oracle_cap_id,
                channel_package_id,
                payment_token_type,
                price_token_mist,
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
                    digest,
                    pubkey,
                    current_address,
                    event_id,
                    banner,
                    channel_name,
                    channel_description,
                    website,
                    social_links,
                    channel_id,  
                    channel_pool_id,
                    channel_fee_id,
                    interval_id,
                    channel_oracle_id,
                    channel_oracle_cap_id,
                    channel_package_id,
                    payment_token_type,
                    price_token_mist,
                    updated_at
                },
                create: {
                  // Fields to create a new account if it doesn't exist
                  owner, 
                  digest,
                  pubkey,
                  current_address,
                  event_id,
                  banner,
                  channel_name,
                  channel_description,
                  website,
                  social_links,
                  channel_id,  
                  channel_pool_id,
                  channel_fee_id,
                  interval_id,
                  channel_oracle_id,
                  channel_oracle_cap_id,
                  channel_package_id,
                  payment_token_type,
                  price_token_mist,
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