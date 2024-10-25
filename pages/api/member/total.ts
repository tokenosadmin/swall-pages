
import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
        try {
            //console.log(req.body.slug)
            let members: any[] = await prisma.$queryRaw`SELECT *
            FROM members where multisig_address = ${req.body.multisigAddress} and channel_event_id = ${req.body.channel_event_id} and status = 'ACTIVE' FOR UPDATE;`
            let total = members.length

            //console.log('in get list' + JSON.stringify(req.body.pubkey + ' ' + req.body.channel_event_id))

            res.status(200).json( {members, total} )

        } catch(err) {
            res.status(500).json({ err })
        }
    }