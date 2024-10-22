import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
        try {
            //console.log(req.body.slug)
            let channels = await prisma.$queryRaw`SELECT *
            FROM channels where channels.channel_name = ${req.body.name.trim()}
            FOR UPDATE;`

            //console.log('in get list' + JSON.stringify(channels))

            res.status(200).json( {channels} )

        } catch(err) {
            res.status(500).json({ err })
        }
    }