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
import {  CampaignReferRequest, CampaignReferResponse } from "lib/shared/interfaces";
import { ReferralCreated } from "types";


const buildTx: GaslessTransactionBuilder = async ( req ) => {
    const [error, body] = validate(req.body, CampaignReferRequest);
    if (error) throw new InvalidRequest(error.message);

    let myAddress = body.multisigAddress
  
    console.log("Preparing create referral tx for zkLogin wallet", myAddress);



    return await buildGaslessTransaction((txb) => {
        console.log('in channel mutate buildGaslessTransaction ', myAddress)
        txb.setSender(myAddress)
        // Source code for this example Move function:
        // https://github.com/shinamicorp/shinami-typescript-sdk/blob/90f19396df9baadd71704a0c752f759c8e7088b4/move_example/sources/math.move#L13
        txb.moveCall({
            target: `${SWALL_CAMPAGIN_PACKAGE_ID}::campaign::add_referral`,
            arguments: [
                txb.object(body.campaign_id),
                txb.object('0x6'),
                txb.pure.string(body.link),
            ],
        });
    }, {
        sender: myAddress,
        sui: sui,
        gasBudget: 100_000_000
    })
};

const parseTxRes: TransactionResponseParser<CampaignReferResponse> = async (req, txRes, user) => {
    // Requires "showEvents: true" in tx response options.
    const event = first(txRes.events);
    if (!event) throw new Error("Event missing from tx response");

    let referralCreatedData = txRes.events?.at(0)?.parsedJson as ReferralCreated;


    return { txDigest: txRes.digest, referral: referralCreatedData };
};


export default zkLoginSponsoredTxExecHandler(sui, gas, buildTx, parseTxRes, {
    showEvents: true,
    showEffects: true,
    showObjectChanges: true,
    showBalanceChanges: true,
});