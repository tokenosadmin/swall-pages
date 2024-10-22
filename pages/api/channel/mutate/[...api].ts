
// submit on-chain tx

// insert channel metadata

// insert channel kv

import { gas, sui } from "lib/api/shinami";
import { SWALL_MOVE_PACKAGE_ID, INTERVAL_OBJECT_ID, API_HOST,  } from 'lib/api/move'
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
import {  ChannelRequest, CommonResponse, } from "lib/shared/interfaces";
//import { FollowData } from "types/follow";
import { CHANNEL_CREATE_API_ROUTE, CHANNEL_MUTATE_API_ROUTE, CHANNEL_MUTATEDB_API_ROUTE, LICENSE_CREATE_KV_API_ROUTE, LICENSE_MUTATEDB_API_ROUTE } from "const";
import { ChannelCreated, LicenseCreated } from "types";


const buildTx: GaslessTransactionBuilder = async ( req ) => {
    const [error, body] = validate(req.body, ChannelRequest);
    if (error) throw new InvalidRequest(error.message);

    let multisigAddress = req.body.multisigAddress
  
    console.log("Preparing create buy tx for zkLogin wallet", multisigAddress);

    let coindata = await sui.getCoins({owner: multisigAddress})

    return await buildGaslessTransaction((txb) => {

        txb.setSender(req.body.multisigAddress)

        if (parseInt(req.body.coin_count) > 1) {
            let len = coindata.data.length;
            let i = 1;
            let base = coindata.data[0].coinObjectId;
            while (i < len) {
                let tobeMerged = coindata.data[i].coinObjectId;
                txb.mergeCoins(txb.object(base), [txb.object(tobeMerged)]);
                i = i + 1;   
            }
        }
        //console.log("txb.setSender", req.body.multisigAddress);
        // Source code for this example Move function:
        // https://github.com/shinamicorp/shinami-typescript-sdk/blob/90f19396df9baadd71704a0c752f759c8e7088b4/move_example/sources/math.move#L13
        txb.moveCall({
          target: `${SWALL_MOVE_PACKAGE_ID}::channel::create_channel`,
          arguments: [
            txb.pure(req.body.name), 
            txb.pure(req.body.description),
            txb.pure(req.body.avatar),
            txb.pure(req.body.protocol_destination),
            txb.object(coindata.data[0].coinObjectId),
            txb.object('0x6'),
        ],
        });
      })

 
    // const gaslessTxBytes = await buildGaslessTransaction({
    //   sui,
    //   build: async (txb) => {
    //     // if multip coins, merget into 1 coin first
    //     if (parseInt(body.coin_count) > 1) {
    //         let len = coindata.data.length;
    //         let i = 1;
    //         let base = coindata.data[0].coinObjectId;
    //         while (i < len) {
    //             let tobeMerged = coindata.data[i].coinObjectId;
    //             txb.mergeCoins(txb.object(base), [txb.object(tobeMerged)]);
    //             i = i + 1;   
    //         }
    //     }

    //     console.log('arguments 1st argument ' + coindata.data[0].coinObjectId + ' ')
    //     txb.moveCall({
    //         target: `${MYPOST_MOVE_PACKAGE_ID}::profile::follow`,
    //         arguments: [
    //             txb.object(coindata.data[0].coinObjectId),
    //             txb.object(body.global),
    //             txb.object(body.my_profile),
    //             txb.object(body.following_pool),
    //             txb.object(body.follower_pool),
    //             txb.object('0x6')
    //         ],
    //     });
    //   },
    // });
    //return { gaslessTxBytes, gasBudget: 100_000_000 };
};

const parseTxRes: TransactionResponseParser<CommonResponse> = async (req, txRes, user) => {
    // Requires "showEvents: true" in tx response options.
    const event = first(txRes.events);
    if (!event) throw new Error("Event missing from tx response");

    let channelCreatedData = txRes.events?.at(0)?.parsedJson as ChannelCreated;
    let body = {
            multisig_address: req.body.multisigAddress,
            digest: txRes.digest,
            channel_id: channelCreatedData.channel_id,
            channel_pool_id: channelCreatedData.channel_pool_id,
            channel_meta_id: channelCreatedData.id,
            package_id: `${SWALL_MOVE_PACKAGE_ID}`,
            interval_id: `${INTERVAL_OBJECT_ID}`,
            created_at: new Date(),
            updated_at: new Date()
    }
    const channelRes = await fetch(`${API_HOST}${CHANNEL_MUTATEDB_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body)
    })
    let channelJson = await channelRes.json()
    let licenseCreatedData = txRes.events?.at(1)?.parsedJson as LicenseCreated;
    let followBody = {
        digest: txRes.digest,
        license_id: licenseCreatedData.license_id,
        channel_pool_id: licenseCreatedData.channel_pool_id,
        license_meta_id: licenseCreatedData.license_meta_id,
        owner: licenseCreatedData.buyer,
        price: '0',
        type: 'buy',
        package_id: `${SWALL_MOVE_PACKAGE_ID}`,
        interval_id: `${INTERVAL_OBJECT_ID}`,
        created_at: new Date(),
        updated_at: new Date()
    }
    const licenseRes = await fetch(`${API_HOST}${LICENSE_MUTATEDB_API_ROUTE}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(followBody)
    })
    let licenseJson = await licenseRes.json()
    // await fetch(`${CHANNEL_CREATE_KV_API_ROUTE}`, {
    //     method: "POST",
    //     body: JSON.stringify({ channel, multisigAddress, txDigest: tx.txDigest }),
    //     headers: {
    //       "Content-Type": "application/json",
    //     },
    // }),
    // await fetch(`${LICENSE_CREATE_KV_API_ROUTE}`, {
    //     method: "POST",
    //     body: JSON.stringify({ license, multisigAddress, txDigest: tx.txDigest }),
    //     headers: {
    //       "Content-Type": "application/json",
    //     },
    // })

    return { txDigest: txRes.digest };
};


export default zkLoginSponsoredTxExecHandler(sui, gas, buildTx, parseTxRes, {
    showEvents: true,
    showEffects: true,
    showObjectChanges: true,
    showBalanceChanges: true,
});