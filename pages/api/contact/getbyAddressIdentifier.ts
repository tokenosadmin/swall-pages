


import { FOLLOW_STATUS } from "const";
import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
    let result;
    try {
        if (req.method === 'POST') {
            const {
                follower_multisig_address,
                following_multisig_address,
                status,
            } = req.body;
            console.log('follower_multisig_address', follower_multisig_address)
            console.log('following_multisig_address', following_multisig_address)
            console.log('status', status)
            try {
              	const contact = await prisma.contacts.findUnique({
					where: {
						identifier: {
							follower_multisig_address: follower_multisig_address,
							following_multisig_address: following_multisig_address,
							status: status
						}
					},
				});
                //console.log('contact', contact)
				res.status(200).json(contact);
            } catch (error) {
				console.error("Failed to get contact by address pair", error);
				res.status(500).json({ error: "Failed to get contact by address pair" });
            }
        } else {
            // Handle any other HTTP methods
            res.setHeader('Allow', ['POST']);
            res.status(405).end(`Method ${req.method} Not Allowed`);
        }
        res.status(200).json( result )
    } catch (err) {
        res.status(500).json(err)
    }
}
