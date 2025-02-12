import { gas, sui } from "lib/api/shinami";
import { SWALL_CHANNEL_PACKAGE_ID, CHANNEL_ORACLE_OBJECT_ID, SWALL_CAMPAGIN_PACKAGE_ID } from 'lib/api/move'
import { buildGaslessTransaction } from "@shinami/clients/sui";
import { first } from "lib/shared/utils";
import {
    GaslessTransactionBuilder,
    InvalidRequest,
    TransactionResponseParser,
    zkLoginSponsoredTxExecHandler,
} from "lib/zklogin/server/pages";
import { mask, validate } from "superstruct";
import {  CampaignClaimRequest, CampaignClaimResponse, CampaignReferResponse, CampaignRequest } from "lib/shared/interfaces";
import { ClaimCreated } from "types";
import { bcs } from '@mysten/bcs';

const buildTx: GaslessTransactionBuilder = async ( req ) => {
    const [error, body] = validate(req.body, CampaignClaimRequest);
    if (error) throw new InvalidRequest(error.message);

    let myAddress = body.multisigAddress
  
    console.log("Preparing create buy tx for zkLogin wallet", myAddress);

    console.log('body in claim mutate', body)

    return await buildGaslessTransaction((txb) => {
        console.log('in channel mutate buildGaslessTransaction ', myAddress)
        txb.setSender(myAddress)
        // Source code for this example Move function:
        // https://github.com/shinamicorp/shinami-typescript-sdk/blob/90f19396df9baadd71704a0c752f759c8e7088b4/move_example/sources/math.move#L13
        const outputBytes = Buffer.from(req.body.output, 'hex');
        const inputBytes = Buffer.from(req.body.input, 'hex');
        const publicKeyBytes = Buffer.from(req.body.public_key, 'hex');
        const proofBytes = Buffer.from(req.body.proof, 'hex');

        const output = bcs.vector(bcs.u8()).serialize(outputBytes).toBytes();
        const input = bcs.vector(bcs.u8()).serialize(inputBytes).toBytes();
        const publicKey = bcs.vector(bcs.u8()).serialize(publicKeyBytes).toBytes();
        const proof = bcs.vector(bcs.u8()).serialize(proofBytes).toBytes();
        
        
        txb.moveCall({
            target: `${body.campaign_package_id}::campaign::claim`,
            arguments: [
                txb.pure(output),
                txb.pure(input),
                txb.pure(publicKey),
                txb.pure(proof),
                txb.pure.address(body.referral_address),
                txb.object(`${body.campaign_id}`),
                txb.object('0x6'),
            ],
            typeArguments: [
                req.body.coin_type
            ]
        });
    }, {
        sender: myAddress,
        sui: sui,
        gasBudget: 100_000_000
    })
};

const parseTxRes: TransactionResponseParser<CampaignClaimResponse> = async (req, txRes, user) => {
    // Requires "showEvents: true" in tx response options.
    const event = first(txRes.events);
    if (!event) throw new Error("Event missing from tx response");

    let claimCreatedData = txRes.events?.at(0)?.parsedJson as ClaimCreated;

    return { txDigest: txRes.digest, claim: claimCreatedData };
};


export default zkLoginSponsoredTxExecHandler(sui, gas, buildTx, parseTxRes, {
    showEvents: true,
    showEffects: true,
    showObjectChanges: true,
    showBalanceChanges: true,
});