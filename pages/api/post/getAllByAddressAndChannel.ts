import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        // console.log('in get posts by address and channel ' + JSON.stringify(req.body))
        // let pageSize = req.body.pageSize;
        // let pageNumber = req.body.currentPage - 1;
        // let offset = pageNumber * pageSize;
        try {
            //console.log(req.body.slug)
            //console.log('in get posts ' + JSON.stringify(req.body))
            let posts: any[] = await prisma.$queryRaw`SELECT *
            FROM posts where posts.multisig_address = ${req.body.owner} 
            and posts.channel_event_id = ${req.body.channel_event_id} 
            and posts.status = 'ACTIVE' FOR UPDATE;`

            //console.log('posts ', posts)
            
            res.status(200).json( posts )

        } catch(err) {
            res.status(500).json(JSON.stringify(err))
        }
    }