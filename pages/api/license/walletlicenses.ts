import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        //console.log('in get licenses ' + JSON.stringify(req.body))
        let pageSize = req.body.pageSize;
        let pageNumber = req.body.currentPage - 1;
        let offset = pageNumber * pageSize;
        try {
            let licenses: any[] = await prisma.$queryRaw`SELECT *
            FROM licenses where licenses.owner = ${req.body.multisigAddress} and licenses.type = 'BUY' and licenses.status = 'ACTIVE'
            order by licenses.created_at desc
            limit ${pageSize} offset ${offset};`

           
            //console.log('in get licenses ' + JSON.stringify(licenses))
            res.status(200).json( licenses )

        } catch(err) {
            res.status(500).json({ err })
        }
    }