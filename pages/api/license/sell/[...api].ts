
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
import { CHANNEL_MUTATEDB_API_ROUTE, LICENSE_MUTATEDB_API_ROUTE, LICENSE_MUTATEFALSE_API_ROUTE, LICENSE_TRANSACTION_TYPE } from "const";
import { ChannelCreated, LicenseCreated, LicenseSold } from "types";
import { fetchPost } from "client";


const buildTx: GaslessTransactionBuilder = async ( req ) => {
    const [error, body] = validate(req.body, SellLicenseRequest);
    if (error) throw new InvalidRequest(error.message);

    //let multisigAddress = req.body.multisigAddress
  
    console.log("Preparing create buy tx for zkLogin wallet", body.multisigAddress);

   // let coindata = await sui.getCoins({owner: multisigAddress})

    return await buildGaslessTransaction((txb) => {
        txb.setSender(body.multisigAddress)

        // if (parseInt(body.coin_count) > 1) {
        //     let len = coindata.data.length;
        //     let i = 1;
        //     let base = coindata.data[0].coinObjectId;
        //     while (i < len) {
        //         let tobeMerged = coindata.data[i].coinObjectId;
        //         txb.mergeCoins(txb.object(base), [txb.object(tobeMerged)]);
        //         i = i + 1;   
        //     }
        // }
        //console.log("txb.setSender", req.body.multisigAddress);
        // Source code for this example Move function:
        // https://github.com/shinamicorp/shinami-typescript-sdk/blob/90f19396df9baadd71704a0c752f759c8e7088b4/move_example/sources/math.move#L13
        txb.moveCall({
            target: `${SWALL_CHANNEL_PACKAGE_ID}::channel::sell_license`,
            arguments: [
                txb.pure.address(body.protocol_destination),
                txb.object(body.channel_pool_id),
                txb.object('0x6'),
                txb.object(`${INTERVAL_OBJECT_ID}`)
            ],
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

    // mutate false

    await fetchPost(`${API_HOST}${LICENSE_MUTATEFALSE_API_ROUTE}`, {
        digest: txRes.digest,
        state: 'INACTIVE'
    })

    let licenseSoldData = txRes.events?.at(0)?.parsedJson as LicenseSold;
    // let licenseBody = {
    //     digest: txRes.digest,
    //     channel_digest: licenseSoldData.channel_digest,
    //     license_id: licenseSoldData.license_id,
    //     channel_pool_id: licenseSoldData.channel_pool_id,
    //     owner: licenseSoldData.seller,
    //     current_address: user.wallet,
    //     price: licenseSoldData.price,
    //     type: LICENSE_TRANSACTION_TYPE.SELL,
    //     sell_protocol_fee: licenseSoldData.sell_protocol_fee,
    //     sell_subject_fee: licenseSoldData.sell_subject_fee,
    //     coefficient: licenseSoldData.coefficient,
    //     timestamp_ms: licenseSoldData.timestamp_ms,
    //     package_id: `${SWALL_CHANNEL_PACKAGE_ID}`,
    //     interval_id: `${INTERVAL_OBJECT_ID}`,
    //     created_at: new Date(),
    //     updated_at: new Date()
    // }
    // const licenseRes = await fetchPost(`${API_HOST}${LICENSE_MUTATEDB_API_ROUTE}`, licenseBody)

    return { txDigest: txRes.digest, license: licenseSoldData };
};


export default zkLoginSponsoredTxExecHandler(sui, gas, buildTx, parseTxRes, {
    showEvents: true,
    showEffects: true,
    showObjectChanges: true,
    showBalanceChanges: true,
});