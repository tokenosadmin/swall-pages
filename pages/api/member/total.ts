
import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
        try {
            
            let members: any[] = await prisma.$queryRaw`SELECT *
            FROM members where channel_event_id = ${req.body.channel_event_id} and status = 'ACTIVE' FOR UPDATE;`
            let total = members.length

            res.status(200).json( total )

        } catch(err) {
            res.status(500).json({ err })
        }
    }