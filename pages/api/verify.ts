import { NextApiRequest } from "next";
import { NextApiResponse } from "next";
import { Transaction } from '@mysten/sui/transactions';
import { Ed25519Keypair } from '@mysten/sui/keypairs/ed25519';
import { SuiClient } from '@mysten/sui/client';
import { bcs, fromHex, toHex } from '@mysten/bcs';


const SUI_MIST = 1000000000

const phrase = process.env.NEXT_PUBLIC_ADMIN_PHRASE;
const fullnode = process.env.NEXT_PUBLIC_FULLNODE!;
const keypair = Ed25519Keypair.fromSecretKey(phrase!);
const client = new SuiClient({
    url: fullnode,
});

const packageId = process.env.NEXT_PUBLIC_ECVRF_PACKAGE_ID;
const moduleName = 'ecvrf';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    try {
        console.log('output', req.body.output);
        console.log('input', req.body.input);
        console.log('public_key', req.body.public_key);
        console.log('proof', req.body.proof);


        const outputBytes = Buffer.from(req.body.output, 'hex');
        const inputBytes = Buffer.from(req.body.input, 'hex');
        const publicKeyBytes = Buffer.from(req.body.public_key, 'hex');
        const proofBytes = Buffer.from(req.body.proof, 'hex');

        const output = bcs.vector(bcs.u8()).serialize(outputBytes).toBytes();
        const input = bcs.vector(bcs.u8()).serialize(inputBytes).toBytes();
        const publicKey = bcs.vector(bcs.u8()).serialize(publicKeyBytes).toBytes();
        const proof = bcs.vector(bcs.u8()).serialize(proofBytes).toBytes();


        const transaction = new Transaction();
        transaction.setGasBudget(SUI_MIST / 10);

        transaction.moveCall({
            target: `${packageId}::${moduleName}::verify_ecvrf`,
            arguments: [
                transaction.pure(output),
                transaction.pure(input),
                transaction.pure(publicKey),
                transaction.pure(proof),
            ],
        });
        const response = await client.signAndExecuteTransaction({
            signer: keypair,
            transaction,
        });

        console.log(response);

        res.status(200).json(response);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal server error" });
    }
}