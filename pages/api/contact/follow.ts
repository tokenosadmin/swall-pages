
import { FOLLOW_STATUS } from "const";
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
                following_pubkey,
                follower_pubkey,
                following_multisig_address,
                follower_multisig_address,
                follower_current_address,
                event_id,
                status,
                identifier_status,
                created_at,
                updated_at
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const tx = await prisma.contacts.upsert({
                where: {
                  identifier: {
                    following_multisig_address: following_multisig_address,
                    follower_multisig_address: follower_multisig_address,
                    status: identifier_status
                  },
                  // Use your @@unique fields here as a composite identifier

                },
                update: {
                  following_pubkey,
                  follower_pubkey,
                  // Fields to update if the account exists
                  following_multisig_address,
                  follower_multisig_address,
                  follower_current_address,
                  event_id,
                  status: status,
                  updated_at
                },
                create: {
                  // Fields to create a new account if it doesn't exist
                  following_pubkey,
                  follower_pubkey,
                  following_multisig_address,
                  follower_multisig_address,
                  follower_current_address,
                  event_id,
                  status: status,
                  updated_at,
                  created_at
                },
              });
              res.status(200).json(tx);
            } catch (error) {
              console.error("Failed to upsert profile:", error);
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

