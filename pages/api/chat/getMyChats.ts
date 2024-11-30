import { sui } from "lib/api/shinami";
import prisma from "lib/prisma";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages";
import type { NextApiRequest, NextApiResponse } from 'next'

async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
        let pageSize = req.body.pageSize;
        let pageNumber = req.body.currentPage - 1;
        let offset = pageNumber * pageSize;
        let multisigAddress = req.body.multisigAddress;
        try {
            //console.log(req.body.slug)
            // const result: any[] = await prisma.$queryRaw`
            // SELECT * FROM (
            //   SELECT *,
            //          ROW_NUMBER() OVER (PARTITION BY channel_event_id ORDER BY created_at DESC) as rn
            //   FROM chats
            //   WHERE multisig_address = ${multisigAddress}
            // ) subquery
            // WHERE rn = 1
            // LIMIT ${pageSize} OFFSET ${offset};`;
            // //console.log(result)
            // const serializedResult = result.map((item: any) => ({
            //     ...item,
            //     rn: Number(item.rn) // Convert BigInt to Number
            // }));

            const result: any[] = await prisma.chats.findMany({
                where: {
                    multisig_address: multisigAddress
                },
                orderBy: {
                    created_at: 'desc'
                },
                take: pageSize,
                skip: offset
            });

            res.status(200).json( result )

        } catch(err) {
            console.log(err)
            res.status(500).json(err)
        } finally {
            await prisma.$disconnect();
        }
    }

export default withZkLoginUserRequired(sui, handler)