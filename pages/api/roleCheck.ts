import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        

        let isCreator = false;
        let isMember = false;
        let isLicenseHolder = false;
        //console.log('in access lit ' + req.body.currentPage)
        try {
            //console.log(req.body.slug)
            let channels: any[] = await prisma.$queryRaw`SELECT *
            FROM channels where channels.event_id = ${req.body.channel_event_id} and channels.owner = ${req.body.owner}
            FOR UPDATE;`
            if (channels && channels.length > 0) {
                isCreator = true
            }

            let members: any[] = await prisma.$queryRaw`SELECT *
            FROM members where members.channel_event_id = ${req.body.channel_event_id} and members.multisig_address = ${req.body.owner} and members.status = 'ACTIVE'
            FOR UPDATE;`
            if (members && members.length > 0) {
                isMember = true
            }

            let licenses: any[] = await prisma.$queryRaw`SELECT *
            FROM licenses where licenses.channel_event_id = ${req.body.channel_event_id} and licenses.owner = ${req.body.owner} and licenses.type = 'BUY' and licenses.status = 'ACTIVE'
            FOR UPDATE;`
            //console.log('in check role ' + JSON.stringify(licenses))
            if (licenses && licenses.length > 0) {
                isLicenseHolder = true
            }

            //console.log('in get list' + JSON.stringify(accesses))

            res.status(200).json( { isCreator, isMember, isLicenseHolder } )

        } catch(err) {
            res.status(500).json({ err })
        }
    }