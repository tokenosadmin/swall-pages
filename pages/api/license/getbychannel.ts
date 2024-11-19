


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
                channel_event_id,
                multisigAddress
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const licenses = await prisma.licenses.findMany({
                where: {
                  // Use your @@unique fields here as a composite identifier
                  channel_event_id: channel_event_id,
                  owner: multisigAddress,
                  status: 'ACTIVE'
                },
              });
              res.status(200).json(licenses);
            } catch (error) {
              console.error("Failed to get license by digest", error);
              res.status(500).json({ error: "Failed to get license by digest" });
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

// export default withZkLoginUserRequired(sui, handler);