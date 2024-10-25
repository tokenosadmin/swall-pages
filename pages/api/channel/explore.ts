import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
        let pageSize = req.body.pageSize;
        let pageNumber = req.body.currentPage - 1;
        let offset = pageNumber * pageSize;
        try {
            //console.log(req.body.slug)
            // let channels: any[] = await prisma.$queryRaw`
            // SELECT distinct m.channel_event_id, c.banner, c.channel_name, c.channel_description, 'Joined' As type, c.created_at
            // FROM members m
            // LEFT JOIN channels c ON m.channel_event_id = c.event_id
            // where m.pubkey != ${req.body.pubkey} and m.status = 'ACTIVE'
            // order by c.created_at DESC
            // limit ${pageSize} offset ${offset};`
            let channels: any[] = await prisma.$queryRaw`SELECT channels.event_id as channel_event_id, channels.banner, 
            channels.channel_name, channels.channel_description, channels.pubkey
            FROM channels where channels.pubkey != ${req.body.pubkey} 
            limit ${pageSize} offset ${offset};`
            let result = {
                channels: channels,
                total: channels.length
            }
            
            //console.log('in get channels ' + JSON.stringify(channels))
            res.status(200).json( result )

        } catch(err) {
            res.status(500).json({ err })
        }
    }