import { gas, sui } from "lib/api/shinami";
import { SWALL_CHANNEL_PACKAGE_ID, CAMPAIGN_FEE_OBJECT_ID, CAMPAIGN_ORACLE_OBJECT_ID, SWALL_CAMPAGIN_PACKAGE_ID } from 'lib/api/move'
import { buildGaslessTransaction } from "@shinami/clients/sui";
import { first } from "lib/shared/utils";
import {
    GaslessTransactionBuilder,
    InvalidRequest,
    TransactionResponseParser,
    zkLoginSponsoredTxExecHandler,
} from "lib/zklogin/server/pages";
import { mask, validate } from "superstruct";
import {  CampaignRequest, CampaignResponse } from "lib/shared/interfaces";
import { NETWORK_FEE_PERCENT, SUI_MIST } from "const";
import { CampaignCreated, CampaignToppedUp, ReferralCreated } from "types";
import moment from "moment";


const buildTx: GaslessTransactionBuilder = async ( req ) => {
    const [error, body] = validate(req.body, CampaignRequest);
    if (error) throw new InvalidRequest(error.message);

    console.log("Preparing create campaign tx for zkLogin wallet", body.multisigAddress);

    const coinMetadata = await sui.getCoinMetadata({ coinType: req.body.typeName });
    if (!coinMetadata) {
        throw new Error("Coin metadata not found");
    }
    console.log('type name', req.body.typeName)
    let coindata = await sui.getCoins({owner: body.multisigAddress, coinType: req.body.typeName})
    //console.log("coindata", coindata)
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
        // let amount = Math.floor(totalFeeMIST)
        // console.log("amount", amount)
        // console.log("CAMPAIGN_FEE_OBJECT_ID", CAMPAIGN_FEE_OBJECT_ID)
        const [payment] = txb.splitCoins(txb.object(coindata.data[0].coinObjectId), [req.body.paymentTokenMist])
        //console.log("txb.setSender", req.body.multisigAddress);
        // Source code for this example Move function:
        // https://github.com/shinamicorp/shinami-typescript-sdk/blob/90f19396df9baadd71704a0c752f759c8e7088b4/move_example/sources/math.move#L13
        txb.moveCall({
            target: `${SWALL_CAMPAGIN_PACKAGE_ID}::campaign::create_campaign`,
            arguments: [
                txb.pure.string(req.body.name), 
                txb.pure.string(req.body.post_id),
                txb.pure.string(req.body.channel_id),
                txb.pure.string(req.body.ad_banner),
                txb.pure.string(req.body.cta_header),
                txb.pure.string(req.body.cta_description),
                txb.pure.string(req.body.cta_action),
                txb.pure.string(req.body.destination_url),
                payment,
                txb.object(coinMetadata.id!),
                txb.pure.u64(req.body.campaign_owner_reward_percentage),
                txb.pure.u64(req.body.campaign_referral_reward_percentage),
                txb.pure.u64(req.body.campaign_end_date),
                txb.pure.u64(req.body.campaign_start_date),
                txb.pure.u64(req.body.no_of_target_referees),
                txb.object(CAMPAIGN_FEE_OBJECT_ID),
                txb.pure.u64(req.body.budget),
                txb.object(CAMPAIGN_ORACLE_OBJECT_ID),
                txb.pure.string(req.body.link),
                txb.object('0x6'),
            ],
            typeArguments: [
                req.body.typeName
            ]
        });
    }, {
        sender: body.multisigAddress,
        sui: sui,
        gasBudget: 100_000_000
    })
};

const parseTxRes: TransactionResponseParser<CampaignResponse> = async (req, txRes, user) => {
    // Requires "showEvents: true" in tx response options.
    const event = first(txRes.events);
    if (!event) throw new Error("Event missing from tx response");

    let campaignCreatedData = txRes.events?.at(0)?.parsedJson as CampaignCreated;
    console.log('in campaign mutate parseTxRes campaignCreatedData', campaignCreatedData)

    let referralCreatedData = txRes.events?.at(1)?.parsedJson as ReferralCreated;
    console.log('in campaign mutate parseTxRes referralCreatedData', referralCreatedData)

    let topupCreatedData = txRes.events?.at(2)?.parsedJson as CampaignToppedUp ;
    console.log('in campaign mutate parseTxRes topupCreatedData', topupCreatedData)

    return { txDigest: txRes.digest, campaign: campaignCreatedData, referral: referralCreatedData, topup: topupCreatedData };
};


export default zkLoginSponsoredTxExecHandler(sui, gas, buildTx, parseTxRes, {
    showEvents: true,
    showEffects: true,
    showObjectChanges: true,
    showBalanceChanges: true,
});