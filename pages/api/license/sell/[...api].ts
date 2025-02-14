
// submit on-chain tx

// insert channel metadata

// insert channel kv

import { gas, sui } from "lib/api/shinami";
import { SWALL_CHANNEL_PACKAGE_ID, INTERVAL_OBJECT_ID, API_HOST,  } from 'lib/api/move'
import { buildGaslessTransaction } from "@shinami/clients/sui";
import { first } from "lib/shared/utils";
import {
    GaslessTransactionBuilder,
    InvalidRequest,
    TransactionResponseParser,
    zkLoginSponsoredTxExecHandler,
    zkLoginTxExecHandler,
} from "lib/zklogin/server/pages";
import { mask, validate } from "superstruct";
import {  LicenseResponse, SellLicenseRequest, } from "lib/shared/interfaces";
import { LicenseSold } from "types";


const buildTx: GaslessTransactionBuilder = async ( req ) => {
    console.log('req.body', req.body)
    const [error, body] = validate(req.body, SellLicenseRequest);
    if (error) throw new InvalidRequest(error.message);

    console.log("Preparing create sell tx for zkLogin wallet", body.multisigAddress);

    const coinMetadata = await sui.getCoinMetadata({ coinType: req.body.typeName });
    if (!coinMetadata) {
        throw new Error("Coin metadata not found");
    }

    return await buildGaslessTransaction((txb) => {
        txb.setSender(body.multisigAddress)

        // Source code for this example Move function:
        // https://github.com/shinamicorp/shinami-typescript-sdk/blob/90f19396df9baadd71704a0c752f759c8e7088b4/move_example/sources/math.move#L13
        txb.moveCall({
            target: `${body.channel_package_object_id}::channel::sell_license`,
            arguments: [
                txb.object(body.channel_fee_object_id),
                txb.object(body.channel_pool_id),
                txb.object(coinMetadata.id!),
                txb.object(body.channel_oracle_id),
                txb.object('0x6'),
                txb.object(`${body.channel_interval_object_id}`)
            ],
            typeArguments: [req.body.typeName]
        });
    }, {
        sender: body.multisigAddress,
        sui: sui,
        gasBudget: 100_000_000
    })
};

const parseTxRes: TransactionResponseParser<LicenseResponse> = async (req, txRes, user) => {
    // Requires "showEvents: true" in tx response options.
    const event = first(txRes.events);
    if (!event) throw new Error("Event missing from tx response");

    let licenseSoldData = txRes.events?.at(0)?.parsedJson as LicenseSold;

    return { txDigest: txRes.digest, license: licenseSoldData };
};


export default zkLoginSponsoredTxExecHandler(sui, gas, buildTx, parseTxRes, {
    showEvents: true,
    showEffects: true,
    showObjectChanges: true,
    showBalanceChanges: true,
});