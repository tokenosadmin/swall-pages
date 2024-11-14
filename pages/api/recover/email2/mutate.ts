import { sui } from "lib/api/shinami";
import prisma from "lib/prisma";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages";
import type { NextApiRequest, NextApiResponse } from 'next'


async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {

    let result;
    try {
        if (req.method === 'POST') {
            const {
                provider,           
                identifier,            
                iss,                  
                aud,                 
                key_claim_name,       
                key_claim_value,       
                wallet,             
                multisig_address,     
                multisig_address_raw,                                          
                email,                 
                avatar,                
                name                  
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const tx = await prisma.auth_recovery.upsert({
                where: {
                  // Use your @@unique fields here as a composite identifier
                  unique_identifier: {
                    identifier: identifier,
                    status: 'ACTIVE'
                  }
                },
                update: {
                  // Fields to update if the account exists
                  provider,           
                  identifier,            
                  iss,                  
                  aud,                 
                  key_claim_name,       
                  key_claim_value,       
                  wallet,             
                  multisig_address,     
                  multisig_address_raw,                                          
                  email: email || '',                 
                  avatar: avatar || '',                
                  name: name || '',
                  update_at: new Date()
                },
                create: {
                  // Fields to create a new account if it doesn't exist
                    provider,           
                    identifier,            
                    iss,                  
                    aud,                 
                    key_claim_name,       
                    key_claim_value,       
                    wallet,             
                    multisig_address,     
                    multisig_address_raw,                                          
                    email: email || '',                 
                    avatar: avatar || '',                
                    name: name || '',
                    create_at: new Date(),
                    update_at: new Date(),
                    status: 'ACTIVE'
                },
              });
              res.status(200).json(tx);
            } catch (error) {
              console.error("Failed to upsert email2:", error);
              res.status(500).json({ error: "Failed to mutatedb email2" });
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

export default withZkLoginUserRequired(sui, handler)