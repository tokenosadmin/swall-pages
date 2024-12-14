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
            // SELECT distinct m.channel_event_id, c.banner, c.channel_name, 
            // c.channel_description, 'Joined' As type, c.created_at, c.owner, c.pubkey
            // FROM members m
            // LEFT JOIN channels c ON m.channel_event_id = c.event_id
            // where m.multisig_address = ${req.body.myAddress} and m.status = 'ACTIVE'
            // order by c.created_at DESC
            // limit ${pageSize} offset ${offset};`


            let campaigns: any[] = [{
                channel_event_id: '1',
                banner: 'https://via.placeholder.com/150',
                channel_name: 'Channel Name',
                channel_description: 'Channel Description',
                type: 'Joined',
                created_at: '2024-01-01',
                owner: '0x1234567890',
                pubkey: '0x1234567890'
            }, {
                channel_event_id: '2',
                banner: 'https://via.placeholder.com/150',
                channel_name: 'Channel Name',
                channel_description: 'Channel Description',
                type: 'Joined',
                created_at: '2024-01-01',
                owner: '0x1234567890',
                pubkey: '0x1234567890'
            }]
            
            res.status(200).json( campaigns )

        } catch(err) {
            res.status(500).json({ err })
        }
    }