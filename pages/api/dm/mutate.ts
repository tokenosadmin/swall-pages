
import { sui } from "lib/api/shinami";
import prisma from "lib/prisma";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages";
import type { NextApiRequest, NextApiResponse } from 'next'


async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {

    // if (!session.user) {
    //     return res.status(401).json({ error: "Unauthorized" });
    // }
    let result;
    try {
        if (req.method === 'POST') {
            const {     
                id,
                from_pubkey,
                to_pubkey,
                from_current_address,
                from_multisig_address,
                to_multisig_address,
                last_content,
                event_id,
                created_at,
                updated_at,
                status
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const tx = await prisma.dms.upsert({
                where: {
                  // Use your @@unique fields here as a composite identifier
                  address_from_to_status: {
                    from_multisig_address: from_multisig_address,
                    to_multisig_address: to_multisig_address,
                    status: status
                  }
                },
                update: {
                  // Fields to update if the account exists
                  from_pubkey,
                  to_pubkey,
                  from_current_address,
                  from_multisig_address,
                  to_multisig_address,
                  last_content,
                  event_id,
                  updated_at,
                  status
                },
                create: {
                  // Fields to create a new account if it doesn't exist
                  from_pubkey,
                  to_pubkey,
                  from_current_address,
                  from_multisig_address,
                  to_multisig_address,
                  last_content,
                  event_id,
                  updated_at,
                  created_at,
                  status
                },
              });
              res.status(200).json(tx);
            } catch (error) {
              console.error("Failed to upsert dms:", error);
              res.status(500).json({ error: "Failed to upsert dms" });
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



export default withZkLoginUserRequired(sui, handler);