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
            let replies: any[] = await prisma.$queryRaw`SELECT replies.*, profiles.user_name, profiles.full_name, profiles.avatar
            FROM replies 
            LEFT JOIN profiles
            ON replies.pubkey = profiles.pubkey
            WHERE replies.post_event_id = ${req.body.post_event_id} limit ${pageSize} offset ${offset}`
            let total = await prisma.$queryRaw`SELECT *
            FROM replies where replies.post_event_id = ${req.body.post_event_id}`
            let result = {
                replies: replies,
                total: total
            }
            
            console.log('in get replies ' + JSON.stringify(replies))
            res.status(200).json( result )

        } catch(err) {
            res.status(500).json({ err })
        }
    }