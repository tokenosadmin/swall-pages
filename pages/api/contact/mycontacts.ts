import { sui } from "lib/api/shinami";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages/session";
import { NextApiRequest, NextApiResponse } from "next";
import prisma from 'lib/prisma';


async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {

    let pageSize = req.body.pageSize;
    let pageNumber = req.body.currentPage - 1;
    let offset = pageNumber * pageSize;
        
    try {
        //console.log(req.body.multisigAddress)
        let contacts = await prisma.$queryRaw`SELECT *
        FROM contacts where contacts.following_multisig_address = ${req.body.multisigAddress} 
        and contacts.status = ${req.body.status}
        limit ${pageSize} offset ${offset};;`

        //console.log('in get list' + JSON.stringify(channels))

        res.status(200).json(contacts)

    } catch(err) {
        res.status(500).json({ err })
    }
}

export default withZkLoginUserRequired(sui, handler);