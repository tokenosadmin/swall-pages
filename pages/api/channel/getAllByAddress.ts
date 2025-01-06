import { sui } from "lib/api/shinami";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages/session";
import { NextApiRequest, NextApiResponse } from "next";
import prisma from 'lib/prisma';


async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {

        
    try {
        //console.log(req.body.myAddress)
        let result: any[]  = await prisma.$queryRaw`SELECT count(*)
        FROM channels where channels.owner = ${req.body.myAddress}`
        
        console.log('result ', result)

        // const serializedResult = result.map((item: any) => ({
        //     ...item,
        //     rn: Number(item.rn) // Convert BigInt to Number
        // }));
        let count = Number(result[0].count)

        console.log('count ', count)

        res.status(200).json(count)

    } catch(err) {
        res.status(500).json({ err })
    }
}

export default withZkLoginUserRequired(sui, handler);