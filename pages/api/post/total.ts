import { sui } from "lib/api/shinami";
import prisma from "lib/prisma";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages";
import type { NextApiRequest, NextApiResponse } from 'next'

export default withZkLoginUserRequired(sui, async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
        try {
            //console.log(req.body.slug)
            let posts: any[] = await prisma.$queryRaw`SELECT *
            FROM posts where posts.multisig_address = ${req.body.multisig_address};`
            let total = posts.length

            //console.log('in get list' + JSON.stringify(accesses))

            res.status(200).json( {posts, total} )

        } catch(err) {
            res.status(500).json({ err })
        }
    })