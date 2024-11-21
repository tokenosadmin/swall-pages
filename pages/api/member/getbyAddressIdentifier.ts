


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
                multisig_address,
                channel_event_id,
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const channel = await prisma.members.findUnique({
                where: {
                  // Use your @@unique fields here as a composite identifier
                  address_identifier: {
                    multisig_address: multisig_address, 
                    channel_event_id: channel_event_id, 
                    status: 'ACTIVE'
                  }
                },
              });
              res.status(200).json(channel);
            } catch (error) {
              console.error("Failed to get channel by event id", error);
              res.status(500).json({ error: "Failed to get channel by event id" });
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