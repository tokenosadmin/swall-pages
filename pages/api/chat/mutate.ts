
import { CHAT_STATUS } from "const";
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
                channel_event_id, 
                current_address,
                multisig_address,
                last_content,   
                created_at,    
                updated_at 
            } = req.body;
           console.log('in chat mutate ' + JSON.stringify(req.body))
        
            try {
              const tx = await prisma.chats.upsert({
                where: {
                  // Use your @@unique fields here as a composite identifier
                  address_channel_status: {
                    channel_event_id: channel_event_id,
                    status: CHAT_STATUS.ACTIVE,
                    multisig_address: multisig_address
                  }
                },
                update: {
                  // Fields to update if the account exists
                    pubkey,       
                    event_id,   
                    channel_event_id,  
                    current_address,
                    multisig_address,
                    last_content,
                    status: CHAT_STATUS.ACTIVE,  
                    updated_at
                },
                create: {
                    pubkey,
                    current_address,
                    multisig_address,
                    last_content,
                    event_id,   
                    channel_event_id,
                    status: CHAT_STATUS.ACTIVE,    
                    created_at,    
                    updated_at 
                },
              });
              res.status(200).json(tx);
            } catch (error) {
              console.error("Failed to upsert chats:", error);
              res.status(500).json({ error: "Failed to upsert chats" });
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

