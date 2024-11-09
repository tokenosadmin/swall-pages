
import { sui } from "lib/api/shinami";
import prisma from "lib/prisma";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages";
import type { NextApiRequest, NextApiResponse } from 'next'

async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
    try {
        //console.log(req.body.slug)
        let licenses: any[] = await prisma.$queryRaw`SELECT *
        FROM licenses where licenses.owner = ${req.body.multisigAddress} and licenses.channel_event_id = ${req.body.channel_event_id} and licenses.status = true and licenses.type= 'buy' FOR UPDATE;`
        let total = licenses.length

        //console.log('in get list' + JSON.stringify(accesses))

        res.status(200).json( {licenses, total} )

    } catch(err) {
        res.status(500).json({ err })
    }
}

export default withZkLoginUserRequired(sui, handler);