import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
        try {
            //console.log(req.body.slug)
            let channels: any[] = await prisma.$queryRaw`SELECT *
            FROM channels where channels.multisig_address = ${req.body.multisig_address};`
            let total = channels.length

            //console.log('in get list' + JSON.stringify(accesses))

            res.status(200).json( {channels, total} )

        } catch(err) {
            res.status(500).json({ err })
        }
    }