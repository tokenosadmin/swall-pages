import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
        let pageSize = req.body.pageSize;
        let pageNumber = req.body.currentPage - 1;
        let offset = pageNumber * pageSize;
        try {
            let campaigns: any[] = await prisma.$queryRaw`
            select * from (
            select c.* 
            from campaigns c
            where c.owner = ${req.body.myAddress}
            union all
            select c.* 
            from campaigns c, campaign_referrals cr
            where c.campaign_id = cr.campaign_id
            and cr.campaign_owner_address != ${req.body.myAddress}
            and cr.referrer_address = ${req.body.myAddress}
            union all
            select c.*
            from campaigns c, campaign_claims cc
            where c.campaign_id = cc.campaign_id
            and cc.campaign_owner_address != ${req.body.myAddress}
            and cc.referee_address = ${req.body.myAddress}
            union all
            select c.*
            from campaigns c, campaign_follows cf
            where cf.campaign_id = c.id
            and cf.campaign_owner_address != ${req.body.myAddress}
            and cf.follower_address = ${req.body.myAddress}
            ) c
            order by c.updated_at DESC
            limit ${pageSize} offset ${offset};`
            
            res.status(200).json( campaigns )

        } catch(err) {
            res.status(500).json({ err })
        }
    }