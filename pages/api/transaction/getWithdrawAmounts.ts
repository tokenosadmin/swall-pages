import { sui } from "lib/api/shinami";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages/session";
import { NextApiRequest, NextApiResponse } from "next";
import prisma from 'lib/prisma';


async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {

        
    try {
        //console.log(req.body.myAddress)
        let data: any[]  = await prisma.$queryRaw`SELECT *
        FROM transaction_balances, transactions
        ON transaction_balances.transaction_digest = transactions.digest
        where transactions.sender = ${req.body.myAddress}`
        
       // console.log('result ', data)

        let count = Number(data.length)

        //console.log('count ', count)

        res.status(200).json(data)

    } catch(err) {
        res.status(500).json({ err })
    }
}

export default withZkLoginUserRequired(sui, handler);