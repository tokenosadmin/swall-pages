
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
import {  BuyLicenseRequest, LicenseResponse, } from "lib/shared/interfaces";
import { ChannelCreated, LicenseCreated } from "types";


const buildTx: GaslessTransactionBuilder = async ( req ) => {
    const [error, body] = validate(req.body, BuyLicenseRequest);
    if (error) throw new InvalidRequest(error.message);

    let multisigAddress = req.body.multisigAddress
  
    console.log("Preparing create buy tx for zkLogin wallet", multisigAddress);

    //let coindata = await sui.getCoins({owner: multisigAddress})
    
    let coindata = await sui.getCoins({owner: multisigAddress, coinType: req.body.typeName})
    console.log('coindata', coindata)

    const coinMetadata = await sui.getCoinMetadata({ coinType: req.body.typeName });
    if (!coinMetadata) {
        throw new Error("Coin metadata not found");
    }

    return await buildGaslessTransaction((txb) => {
        txb.setSender(body.multisigAddress)

        if (parseInt(body.coin_count) > 1) {
            let len = coindata.data.length;
           // console.log('in buy license api ', JSON.stringify(coindata.data))
            if (len > 1) {
                let i = 1;
                let base = coindata.data[0].coinObjectId;
                while (i < len) {
                    let tobeMerged = coindata.data[i].coinObjectId;
                    txb.mergeCoins(txb.object(base), [txb.object(tobeMerged)]);
                    i = i + 1;   
                }
            }
        }
        const [payment] = txb.splitCoins(txb.object(coindata.data[0].coinObjectId), [req.body.paymentTokenMist])
        //console.log("txb.setSender", req.body.multisigAddress);
        // Source code for this example Move function:
        // https://github.com/shinamicorp/shinami-typescript-sdk/blob/90f19396df9baadd71704a0c752f759c8e7088b4/move_example/sources/math.move#L13
        txb.moveCall({
            target: `${body.channel_package_object_id}::channel::buy_license`,
            arguments: [
                txb.object(body.channel_fee_object_id),
                txb.object(coinMetadata.id!),
                txb.object(body.channel_oracle_id),
                payment,
                txb.object(body.channel_pool_id),
                txb.object('0x6'),
            ],
            typeArguments: [body.typeName]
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
    let channelDigest = req.body.channel_digest
    if (!event) throw new Error("Event missing from tx response");

    let licenseCreatedData = txRes.events?.at(0)?.parsedJson as LicenseCreated;
    // let licenseBody = {
    //     digest: txRes.digest,
    //     channel_digest: channelDigest,
    //     current_address: user.wallet,
    //     owner: licenseCreatedData.buyer,
    //     license_id: licenseCreatedData.license_id,
    //     channel_pool_id: licenseCreatedData.channel_pool_id,
    //     price: licenseCreatedData.price,
    //     type: LICENSE_TRANSACTION_TYPE.BUY,
    //     buy_protocol_fee: licenseCreatedData.buy_protocol_fee,
    //     buy_subject_fee: licenseCreatedData.buy_subject_fee,
    //     coefficient: licenseCreatedData.coefficient,
    //     timestamp_ms: licenseCreatedData.timestamp_ms,
    //     package_id: `${SWALL_CHANNEL_PACKAGE_ID}`,
    //     interval_id: `${INTERVAL_OBJECT_ID}`,
    //     created_at: new Date(),
    //     updated_at: new Date()
    // }
    // const licenseRes = await fetchPost(`${API_HOST}${LICENSE_MUTATEDB_API_ROUTE}`, licenseBody)

    return { txDigest: txRes.digest, license: licenseCreatedData };
};


export default zkLoginSponsoredTxExecHandler(sui, gas, buildTx, parseTxRes, {
    showEvents: true,
    showEffects: true,
    showObjectChanges: true,
    showBalanceChanges: true,
});