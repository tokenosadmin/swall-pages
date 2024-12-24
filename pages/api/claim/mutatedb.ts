
import prisma from 'lib/prisma';

export default async function handler(req: any, res: any) {
  if (req.method === 'POST') {
    const {
      digest,
      campaign_post_id,
      campaign_id,
      campaign_event_id,
      total_amount,
      referee_address,
      referee_amount,
      referral_address,
      referral_amount,
      campaign_owner_address,
      campaign_owner_amount,
      campaign_package_id,
      campaign_oracle_object_id,
      campaign_fee_object_id,
      campaign_secret_object_id,
      price_mist,
      status,
      created_at,
      updated_at
    } = req.body;

   // console.log('in refer mutatedb', req.body);

    try {
      const tx = await prisma.campaign_claims.upsert({
        where: {
          identifier: {
            referee_address: referee_address,
            campaign_event_id: campaign_event_id
          }
        },
        update: {
          digest,
          campaign_id,
          campaign_post_id,
          campaign_event_id,
          total_amount : parseInt(total_amount),
          referee_address,
          referee_amount : parseInt(referee_amount),
          referral_address,
          referral_amount : parseInt(referral_amount),
          campaign_owner_address,
          campaign_owner_amount : parseInt(campaign_owner_amount),
          campaign_package_id,
          campaign_oracle_object_id,
          campaign_fee_object_id,
          campaign_secret_object_id,
          price_mist,
          status,
          created_at,
          updated_at
        },
        create: {
          digest,
          campaign_id,
          campaign_post_id,
          campaign_event_id,
          total_amount : parseInt(total_amount),
          referee_address,
          referee_amount : parseInt(referee_amount),
          referral_address,
          referral_amount : parseInt(referral_amount),
          campaign_owner_address,
          campaign_owner_amount : parseInt(campaign_owner_amount),
          campaign_package_id,
          campaign_oracle_object_id,
          campaign_fee_object_id,
          campaign_secret_object_id,
          price_mist,
          status,
          created_at,
          updated_at     
        },
      });
      res.status(200).json(tx);
    } catch (error) {
      console.error("Failed to upsert campaign refer:", error);
      res.status(500).json({ error: "Failed to upsert campaign refer" });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

