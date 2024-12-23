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
            SELECT *
            FROM campaigns c
            where c.owner = ${req.body.myAddress}
            order by c.updated_at DESC
            limit ${pageSize} offset ${offset};`


            res.status(200).json( campaigns )

        } catch(err) {
            res.status(500).json({ err })
        }
    }