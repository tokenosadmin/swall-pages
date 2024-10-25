import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'
import { requestSuiFromFaucetV1 } from "@mysten/sui/faucet";
import { sui } from "lib/api/shinami";
import { NetworkName, requestSuiFromFaucet } from '@polymedia/suits';

export default async function handler( req: NextApiRequest, res: NextApiResponse) {

    const NETWORK: NetworkName = 'testnet';
    const msAddress = '0xf91da7aa8d2236ef9d1939e92d18dd5af71a188801e01307d84d76768980ad5b'

        
    //const host = 'https://faucet.testnet.sui.io'
    //const recipient = '0xe7501fd1eed001954a5397c43d79cc5ae826ba0c357d03afde2945fd5d93fed8'
    let host = req.body.host
    let recipient = req.body.recipient
    console.log('in faucet api ' + JSON.stringify(req.body.recipient))
    try {
        const response = await requestSuiFromFaucetV1({ host, recipient });
        console.log('in faucet api ' + response);
        const balance = await sui.getBalance({ owner: recipient });
        //console.log('in faucet api ' + JSON.stringify(balance));
        return res.status(200).json({ balance, response });
    } catch (error) {
        if (error instanceof Error && error.message.includes('Too many requests')) {
            console.log('in faucet api ' + res.statusCode)
            return res.status(429).json({ error: "Rate limit exceeded. Please try again later." });
        }
        console.error('Error in faucet API:', error);
        return res.status(500).json({ error: "An unexpected error occurred. Please try again later." });
    }
}