import { gas, sui } from "lib/api/shinami";
import { SWALL_CAMPAGIN_PACKAGE_ID } from 'lib/api/move'
import { buildGaslessTransaction } from "@shinami/clients/sui";
import { first } from "lib/shared/utils";
import {
    GaslessTransactionBuilder,
    InvalidRequest,
    TransactionResponseParser,
    zkLoginSponsoredTxExecHandler,
} from "lib/zklogin/server/pages";
import { mask, validate } from "superstruct";
import {  CampaignTopUpRequest, CampaignTopUpResponse } from "lib/shared/interfaces";
import { CampaignToppedUp } from "types";


const buildTx: GaslessTransactionBuilder = async ( req ) => {
    const [error, body] = validate(req.body, CampaignTopUpRequest);
    if (error) throw new InvalidRequest(error.message);

    let myAddress = body.multisigAddress

    console.log("Preparing create topup tx for zkLogin wallet", body.multisigAddress);

    const coinMetadata = await sui.getCoinMetadata({ coinType: req.body.typeName });
    if (!coinMetadata) {
        throw new Error("Coin metadata not found");
    }
    console.log('type name', req.body.typeName)
    let coindata = await sui.getCoins({owner: body.multisigAddress, coinType: req.body.typeName})

    return await buildGaslessTransaction((txb) => {
        console.log('in channel mutate buildGaslessTransaction ', myAddress)
        txb.setSender(myAddress)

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

        const [payment] = txb.splitCoins(txb.object(coindata.data[0].coinObjectId), [req.body.paymentTokenMist])

        // Source code for this example Move function:
        // https://github.com/shinamicorp/shinami-typescript-sdk/blob/90f19396df9baadd71704a0c752f759c8e7088b4/move_example/sources/math.move#L13
        txb.moveCall({
            target: `${SWALL_CAMPAGIN_PACKAGE_ID}::campaign::top_up_campaign`,
            arguments: [
                txb.object(body.campaign_id),
                txb.object(coinMetadata.id!),
                payment,
                txb.pure.u64(req.body.topup_amount_usd),
                txb.object(req.body.campaign_protocol_fee_id),
                txb.object(req.body.campaign_oracle_id),
                txb.object('0x6'),
            ],
        });
    }, {
        sender: myAddress,
        sui: sui,
        gasBudget: 100_000_000
    })
};

const parseTxRes: TransactionResponseParser<CampaignTopUpResponse> = async (req, txRes, user) => {
    // Requires "showEvents: true" in tx response options.
    const event = first(txRes.events);
    if (!event) throw new Error("Event missing from tx response");

    let topupCreatedData = txRes.events?.at(0)?.parsedJson as CampaignToppedUp;


    return { txDigest: txRes.digest, topup: topupCreatedData };
};


export default zkLoginSponsoredTxExecHandler(sui, gas, buildTx, parseTxRes, {
    showEvents: true,
    showEffects: true,
    showObjectChanges: true,
    showBalanceChanges: true,
});