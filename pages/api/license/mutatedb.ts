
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
               digest,
               channel_digest,
               pubkey,
               current_address,
               owner,
               event_id,
               channel_event_id,
               license_id,
               channel_pool_id,
               price,
               type,
               buy_protocol_fee,
               buy_subject_fee,
               sell_protocol_fee,
               sell_subject_fee,
               coefficient,
               timestamp_ms,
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
                        channel_digest,
                        pubkey,
                        current_address,
                        owner,
                        event_id,
                        channel_event_id,
                        license_id,
                        channel_pool_id,
                        price,
                        type,
                        buy_protocol_fee,
                        buy_subject_fee,
                        sell_protocol_fee,
                        sell_subject_fee,
                        coefficient,
                        timestamp_ms,
                        package_id,
                        interval_id,
                        updated_at,
                        status
                    },
                    create: {
                    // Fields to create a new account if it doesn't exist
                    digest,
                    channel_digest,
                    pubkey,
                    current_address,
                    owner,
                    event_id,
                    channel_event_id,
                    license_id,
                    channel_pool_id,
                    price,
                    type,
                    buy_protocol_fee,
                    buy_subject_fee,
                    sell_protocol_fee,
                    sell_subject_fee,
                    coefficient,
                    timestamp_ms,
                    package_id,
                    interval_id, 
                    created_at,    
                    updated_at,
                    status
                    },
               });
              res.status(200).json(tx);
            } catch (error) {
              console.error("Failed to upsert license:", error);
              res.status(500).json({ error: "Failed to upsert license" });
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
