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


const buildTx: GaslessTransactionBuilder = async ( req ) => {
    const [error, body] = validate(req.body, CampaignClaimRequest);
    if (error) throw new InvalidRequest(error.message);

    let myAddress = body.multisigAddress
  
    console.log("Preparing create buy tx for zkLogin wallet", myAddress);

    return await buildGaslessTransaction((txb) => {
        console.log('in channel mutate buildGaslessTransaction ', myAddress)
        txb.setSender(myAddress)
        // Source code for this example Move function:
        // https://github.com/shinamicorp/shinami-typescript-sdk/blob/90f19396df9baadd71704a0c752f759c8e7088b4/move_example/sources/math.move#L13
        txb.moveCall({
            target: `${SWALL_CAMPAGIN_PACKAGE_ID}::campaign::claim`,
            arguments: [
                txb.pure.string(body.secret_code),
                txb.pure.address(body.referral_address),
                txb.object(body.campaign_id),
                txb.object(body.campaign_secret),
                txb.object('0x6'),
            ],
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