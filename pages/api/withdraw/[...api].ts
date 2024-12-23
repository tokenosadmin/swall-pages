
// submit on-chain tx

// insert channel metadata

// insert channel kv

import { gas, sui } from "lib/api/shinami";
import { SWALL_CHANNEL_PACKAGE_ID, INTERVAL_OBJECT_ID, CHANNEL_ORACLE_OBJECT_ID, API_HOST, CHANNEL_FEE_OBJECT_ID,  } from 'lib/api/move'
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
import {  ChannelRequest, ChannelResponse, CommonResponse, WithdrawRequest, } from "lib/shared/interfaces";
import { NETWORK_FEE_PERCENT, SUI_MIST } from "const";
import { ChannelCreated, LicenseCreated } from "types";
import { fetchPost } from "client";


const buildTx: GaslessTransactionBuilder = async ( req ) => {
    const [error, body] = validate(req.body, WithdrawRequest);
    if (error) throw new InvalidRequest(error.message);

//    console.log('in withdraw buildTx', req.body)

    let multisigAddress = req.body.multisigAddress
  
    console.log("Preparing create buy tx for zkLogin wallet", multisigAddress);


    let coindata = await sui.getCoins({owner: multisigAddress})

    return await buildGaslessTransaction((txb) => {
       // console.log('in channel mutate buildGaslessTransaction ', body.multisigAddress)
        txb.setSender(body.multisigAddress)

        if (parseInt(body.coin_count) > 1) {
            let len = coindata.data.length;
            let i = 1;
            let base = coindata.data[0].coinObjectId;
            while (i < len) {
                let tobeMerged = coindata.data[i].coinObjectId;
                txb.mergeCoins(txb.object(base), [txb.object(tobeMerged)]);
                i = i + 1;   
            }
        }
        const [amountCoin] = txb.splitCoins(txb.object(coindata.data[0].coinObjectId), [Number(req.body.amount * SUI_MIST)])
       // console.log('amountCoin', JSON.stringify(amountCoin))
        txb.transferObjects([txb.object(amountCoin)], req.body.recipientAddress)

        //console.log('txb', JSON.stringify(txb))
        
    }, {
        sender: body.multisigAddress,
        sui: sui,
        gasBudget: 100_000_000
    })
};

const parseTxRes: TransactionResponseParser<ChannelResponse> = async (req, txRes, user) => {
    // Requires "showEvents: true" in tx response options.
    const event = first(txRes.events);
   // if (!event) throw new Error("Event missing from tx response");

    // let channelCreatedData = txRes.events?.at(0)?.parsedJson as ChannelCreated;

    // let licenseCreatedData = txRes.events?.at(1)?.parsedJson as LicenseCreated;

    return { txDigest: txRes.digest };
};


export default zkLoginSponsoredTxExecHandler(sui, gas, buildTx, parseTxRes, {
    showEvents: true,
    showEffects: true,
    showObjectChanges: true,
    showBalanceChanges: true,
});