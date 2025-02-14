import { LICENSE_STATUS, LICENSE_TYPE } from "const";
import { sui } from "lib/api/shinami";
import prisma from "lib/prisma";
import { withZkLoginUserRequired } from "lib/zklogin/server/pages";
import type { NextApiRequest, NextApiResponse } from 'next'

async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {

        let result;
        try {
            if (req.method === 'POST') {
                const {
                    digest,
                    channel_digest,
                    pubkey,
                    current_address,
                    owner,
                    channel_event_id,
                    channel_owner,
                    license_id,
                    channel_pool_id,
                    license_price_usd_token_mist,
                    payment_token_type,
                    channel_oracle_id,
                    channel_package_id,
                    interval_id,
                    type,
                    buy_protocol_fee,
                    buy_subject_fee,
                    sell_protocol_fee,
                    sell_subject_fee,
                    coefficient,
                    timestamp_ms,
                    created_at,
                    updated_at,
                    status
               } = req.body;
            console.log('in buy license tx ' + JSON.stringify(req.body))
            
            try {
                let tx = await prisma.$transaction([
                    prisma.licenses.updateMany({
                        where: {
                            channel_digest,
                            status: LICENSE_STATUS.ACTIVE,
                            type: LICENSE_TYPE.SELL,
                            owner
                        },
                        data: {
                            status: LICENSE_STATUS.INACTIVE
                        }
                    }),
                    prisma.licenses.create({
                        data: {
                            digest,
                            channel_digest,
                            pubkey,
                            current_address,
                            owner,
                            channel_event_id,
                            channel_owner,
                            license_id,
                            channel_pool_id,
                            license_price_usd_token_mist,
                            payment_token_type,
                            channel_oracle_id,
                            channel_package_id,
                            interval_id,
                            type,
                            buy_protocol_fee,
                            buy_subject_fee,
                            sell_protocol_fee,
                            sell_subject_fee,
                            coefficient,
                            timestamp_ms,
                            created_at,    
                            updated_at,
                            status
                        }
                    })
                ])
                console.log('in buy license tx ' + JSON.stringify(tx))
                  res.status(200).json(tx[1]);
                } catch (error) {
                  console.error("Failed to sell license:", error);
                  res.status(500).json({ error: "Failed to buy license" });
                }
            } else {
                // Handle any other HTTP methods
                res.setHeader('Allow', ['POST']);
                res.status(405).end(`Method ${req.method} Not Allowed`);
            }
            res.status(200).json( result )
        } catch (err) {
            console.error("Failed to buy license:", err);
            res.status(500).json({ err })
        }

}   

export default withZkLoginUserRequired(sui, handler)