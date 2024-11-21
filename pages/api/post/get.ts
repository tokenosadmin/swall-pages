import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
        let pageSize = req.body.pageSize;
        let pageNumber = req.body.currentPage - 1;
        let offset = pageNumber * pageSize;
        //console.log('in access lit ' + req.body.currentPage)
        try {
            //console.log(req.body.slug)
            //console.log('in get posts ' + JSON.stringify(req.body))
            let posts: any[] = await prisma.$queryRaw`SELECT *
            FROM posts where posts.multisig_address = ${req.body.multisig_address} and posts.channel_event_id = ${req.body.channel_event_id} limit ${pageSize} offset ${offset}
            FOR UPDATE;`
            let total: any[] = await prisma.$queryRaw`SELECT *
            FROM posts  where posts.multisig_address = ${req.body.multisig_address} and posts.channel_event_id = ${req.body.channel_event_id}`
            let result = {
                posts: posts,
                total: total.length
            }
            
            //console.log('in get posts ' + JSON.stringify(req.body.channel_event_id))
            res.status(200).json( result )

        } catch(err) {
            res.status(500).json(JSON.stringify(err))
        }
    }