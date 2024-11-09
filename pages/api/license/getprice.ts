


import { sui } from "lib/api/shinami";
import prisma from "lib/prisma";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages";
import type { NextApiRequest, NextApiResponse } from 'next'

async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        

    try {
        //console.log(req.body.slug)
        let license: any = await prisma.$queryRaw`SELECT * from licenses 
        where licenses.owner = ${req.body.multisigAddress} 
        and licenses.channel_event_id = ${req.body.channel_event_id} 
        and licenses.status = true and licenses.type= 'buy' 
        order by licenses.created_at desc limit 1`

        //console.log('in get list' + JSON.stringify(accesses))

        res.status(200).json(license )

    } catch(err) {
        res.status(500).json({ err })
    }
}

export default withZkLoginUserRequired(sui, handler);