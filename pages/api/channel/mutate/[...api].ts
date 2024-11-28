
// submit on-chain tx

// insert channel metadata

// insert channel kv

import { gas, sui } from "lib/api/shinami";
import { SWALL_CHANNEL_PACKAGE_ID, INTERVAL_OBJECT_ID, SUI_USD_PRICE_OBJECT_ID, API_HOST, CHANNEL_FEE_OBJECT_ID,  } from 'lib/api/move'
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
import {  ChannelRequest, ChannelResponse, CommonResponse, } from "lib/shared/interfaces";
import { NETWORK_FEE_PERCENT, SUI_MIST } from "const";
import { ChannelCreated, LicenseCreated } from "types";
import { fetchPost } from "client";


const buildTx: GaslessTransactionBuilder = async ( req ) => {
    const [error, body] = validate(req.body, ChannelRequest);
    if (error) throw new InvalidRequest(error.message);

    let multisigAddress = req.body.multisigAddress
  
    console.log("Preparing create buy tx for zkLogin wallet", multisigAddress);

    // let suiUsePriceData: any= await sui.getObject({
    //     id: SUI_USD_PRICE_OBJECT_ID,
    //     options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
    // })
    // console.log(suiUsePriceData.data?.content?.fields.price)
    // let suiUSDMIST = suiUsePriceData.data?.content?.fields.price

    // let channelFeeData: any= await sui.getObject({
    //     id: CHANNEL_FEE_OBJECT_ID,
    //     options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
    // })
    // console.log(channelFeeData.data?.content?.fields.price)
    // let channelFeeMIST = channelFeeData.data?.content?.fields.price * SUI_MIST


    let networkFeeMIST = req.body.channelFeeMIST * NETWORK_FEE_PERCENT / 100

    let totalFeeMIST = req.body.channelFeeMIST + networkFeeMIST

    let coindata = await sui.getCoins({owner: multisigAddress})

    return await buildGaslessTransaction((txb) => {
        console.log('in channel mutate buildGaslessTransaction ', body.multisigAddress)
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
        let amount = Math.floor((totalFeeMIST / req.body.suiUSDMIST))
        console.log("amount", amount)
        const [payment] = txb.splitCoins(txb.object(coindata.data[0].coinObjectId), [amount])
        //console.log("txb.setSender", req.body.multisigAddress);
        // Source code for this example Move function:
        // https://github.com/shinamicorp/shinami-typescript-sdk/blob/90f19396df9baadd71704a0c752f759c8e7088b4/move_example/sources/math.move#L13
        txb.moveCall({
            target: `${SWALL_CHANNEL_PACKAGE_ID}::channel::create_channel`,
            arguments: [
                txb.pure.string(req.body.name), 
                txb.pure.string(req.body.description),
                txb.pure.string(req.body.avatar),
                txb.pure.address(req.body.protocol_destination),
                //txb.object(coindata.data[0].coinObjectId),
                payment,
                txb.object(CHANNEL_FEE_OBJECT_ID),
                txb.object(SUI_USD_PRICE_OBJECT_ID),
                txb.object('0x6'),
            ],
        });
    }, {
        sender: body.multisigAddress,
        sui: sui,
        gasBudget: 100_000_000
    })
};

const parseTxRes: TransactionResponseParser<ChannelResponse> = async (req, txRes, user) => {
    // Requires "showEvents: true" in tx response options.
    const event = first(txRes.events);
    if (!event) throw new Error("Event missing from tx response");

    let channelCreatedData = txRes.events?.at(0)?.parsedJson as ChannelCreated;

    let licenseCreatedData = txRes.events?.at(1)?.parsedJson as LicenseCreated;

    return { txDigest: txRes.digest, channel: channelCreatedData, license: licenseCreatedData };
};


export default zkLoginSponsoredTxExecHandler(sui, gas, buildTx, parseTxRes, {
    showEvents: true,
    showEffects: true,
    showObjectChanges: true,
    showBalanceChanges: true,
});