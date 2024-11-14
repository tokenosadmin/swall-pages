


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
                multisigAddress,
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const profile = await prisma.profiles.findUnique({
                where: {
                  // Use your @@unique fields here as a composite identifier
                  multisig_address: multisigAddress
                },
              });
              res.status(200).json(profile);
            } catch (error) {
              console.error("Failed to get profile by multisig_address", error);
              res.status(500).json({ error: "Failed to get profile by multisig_address" });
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