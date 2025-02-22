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
            // let channels: any[] = await prisma.$queryRaw`SELECT channels.event_id as channel_event_id, channels.banner, 
            // channels.channel_name, channels.channel_description, channels.owner
            // FROM channels where channels.owner != ${req.body.myAddress} 
            // limit ${pageSize} offset ${offset};`
            let channels: any[] = await prisma.$queryRaw`
            SELECT distinct m.channel_event_id as event_id, c.banner, c.channel_name, 
            c.channel_description, 'Joined' As type, c.created_at, c.owner, c.pubkey
            FROM members m
            LEFT JOIN channels c ON m.channel_event_id = c.event_id
            where (m.multisig_address != ${req.body.myAddress} and m.status = 'ACTIVE') or (m.multisig_address = ${req.body.myAddress} and m.status = 'INACTIVE')
            order by c.created_at DESC
            limit ${pageSize} offset ${offset};`
          
            //console.log('in get channels ' + JSON.stringify(channels))
            res.status(200).json( channels )

        } catch(err) {
            res.status(500).json({ err })
        }
    }