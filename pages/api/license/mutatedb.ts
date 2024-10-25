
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
                digest,
                pubkey,
                current_address,
                owner,
                event_id,
                channel_event_id,
                lower_budget_price,
                higher_buget_price,
                license_id,
                channel_pool_id,
                license_meta_id,
                price,
                type,
                package_id,
                interval_id,
                created_at,
                updated_at,
                status
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const tx = await prisma.licenses.upsert({
                where: {
                  // Use your @@unique fields here as a composite identifier
                  digest: digest
                },
                update: {
                  // Fields to update if the account exists
                    digest,
                    pubkey,
                    current_address,
                    owner,
                    event_id,
                    channel_event_id,
                    lower_budget_price,
                    higher_buget_price,
                    license_id,
                    channel_pool_id,
                    license_meta_id,
                    price,
                    type,
                    package_id,
                    interval_id,
                    updated_at,
                    status
                },
                create: {
                  // Fields to create a new account if it doesn't exist
                    digest,
                    pubkey,
                    current_address,
                    owner,
                    event_id,
                    channel_event_id,
                    lower_budget_price,
                    higher_buget_price,
                    license_id,
                    channel_pool_id,
                    license_meta_id,
                    price,
                    type,
                    package_id,
                    interval_id, 
                    created_at,    
                    updated_at,
                    status
                },
              });
              res.status(200).json(tx);
            } catch (error) {
              console.error("Failed to upsert account:", error);
              res.status(500).json({ error: "Failed to upsert transaction" });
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