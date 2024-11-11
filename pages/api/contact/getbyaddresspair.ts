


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
                follower_multisig_address,
                following_multisig_address
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const contact = await prisma.contacts.findUnique({
                where: {
                  // Use your @@unique fields here as a composite identifier
                  address_identifier: {
                    follower_multisig_address: follower_multisig_address,
                    following_multisig_address: following_multisig_address,
                    status: 'ACTIVE'
                  }
                },
              });
              res.status(200).json(contact);
            } catch (error) {
              console.error("Failed to get contact by address pair", error);
              res.status(500).json({ error: "Failed to get contact by address pair" });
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