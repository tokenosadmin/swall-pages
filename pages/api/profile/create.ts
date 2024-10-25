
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
              pubkey,
              event_id,
              current_address,
              multisig_address,
              code,
              parent_code,
              full_name,
              user_name,
              email,
              website,
              bio,
              status,
              avatar,
              joined,
              created_at,
              updated_at
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const tx = await prisma.profiles.upsert({
                where: {
                  // Use your @@unique fields here as a composite identifier
                  pubkey: pubkey,
                },
                update: {
                  // Fields to update if the account exists
                  pubkey,
                  event_id,
                  current_address,
                  multisig_address,
                  code,
                  parent_code,
                  full_name,
                  user_name,
                  email,
                  status,
                  website,
                  bio,
                  avatar,
                  joined,
                  updated_at
                },
                create: {
                  // Fields to create a new account if it doesn't exist
                  pubkey,
                  event_id,
                  current_address,
                  multisig_address,
                  code,
                  parent_code,
                  full_name,
                  user_name,
                  email,
                  status,
                  website,
                  bio,
                  avatar,
                  joined,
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

