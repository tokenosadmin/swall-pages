import { sui } from "lib/api/shinami";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages/session";
import { NextApiRequest, NextApiResponse } from "next";
import prisma from 'lib/prisma';


async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {


        
    try {
        //console.log(req.body.multisigAddress)
        let following_list = await prisma.$queryRaw`SELECT contacts.*
        FROM contacts where contacts.following_multisig_address = ${req.body.multisigAddress} and contacts.status = 'ACTIVE'`

        //console.log('in get list' + JSON.stringify(channels))

        res.status(200).json(following_list)

    } catch(err) {
        res.status(500).json({ err })
    }
}

export default withZkLoginUserRequired(sui, handler);