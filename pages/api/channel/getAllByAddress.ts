import { sui } from "lib/api/shinami";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages/session";
import { NextApiRequest, NextApiResponse } from "next";
import prisma from 'lib/prisma';


async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {

        
    try {
        //console.log(req.body.myAddress)
        let channels = await prisma.$queryRaw`SELECT *
        FROM channels where channels.owner = ${req.body.myAddress}
        order by channels.created_at desc`

       // console.log('channels ', channels)

        res.status(200).json(channels)

    } catch(err) {
        res.status(500).json({ err })
    }
}

export default withZkLoginUserRequired(sui, handler);