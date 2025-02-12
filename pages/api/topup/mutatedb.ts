
import prisma from 'lib/prisma';

export default async function handler(req: any, res: any) {
  if (req.method === 'POST') {
    const {
      digest,
      campaign_id,
      campaign_event_id,
      campaign_oracle_id,
      campaign_package_id,
      coin_metadata_id,
      topup_amount_usd,
      topup_amount_token_mist,
      price_token_mist,
      remaining_amount_token_mist,
      no_of_target_referees,
      payment_token_type,
      token_mist_value_per_claim,
      sender_address,
      current_address,
      timestamp_ms,
      created_at,
      updated_at
    } = req.body;

    console.log('in topup mutatedb', req.body);

    try {
      const tx = await prisma.campaign_topups.upsert({
        where: {
          digest: digest
        },
        update: {
          digest,
          campaign_id,
          campaign_event_id,
          campaign_oracle_id,
          campaign_package_id,
          coin_metadata_id,
          topup_amount_usd,
          topup_amount_token_mist,
          price_token_mist,
          remaining_amount_token_mist,
        //  no_of_target_referees: parseInt(no_of_target_referees),
          payment_token_type,
          token_mist_value_per_claim,
          sender_address,
          current_address,
          timestamp_ms,
          created_at,
          updated_at
        },
        create: {
          digest,
          campaign_id,
          campaign_event_id,
          campaign_oracle_id,
          campaign_package_id,
          coin_metadata_id,
          topup_amount_usd,
          topup_amount_token_mist,
          price_token_mist,
          remaining_amount_token_mist,
         // no_of_target_referees: parseInt(no_of_target_referees),
          payment_token_type,
          token_mist_value_per_claim,
          sender_address,
          current_address,
          timestamp_ms,
          created_at,
          updated_at     
        },
      });
      res.status(200).json(tx);
    } catch (error) {
      console.error("Failed to upsert campaign topup:", error);
      res.status(500).json({ error: "Failed to upsert campaign topup" });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

