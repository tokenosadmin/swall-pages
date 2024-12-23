import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
        // let pageSize = 20;
        // let pageNumber = req.body.currentPage - 1;
        // let offset = pageNumber * pageSize;
        //console.log('in access lit ' + req.body.currentPage)
        try {
            //console.log(req.body.slug)
            let chats = await prisma.$queryRaw`SELECT distinct channel_event_id, pubkey
            FROM chats c where c.pubkey = ${req.body.pubkey};`

            console.log('in get list' + JSON.stringify(req.body.pubkey))

            res.status(200).json( chats )

        } catch(err) {
            res.status(500).json({ err })
        }
    }