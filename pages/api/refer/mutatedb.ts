
import prisma from 'lib/prisma';

export default async function handler(req: any, res: any) {
  if (req.method === 'POST') {
    const {
      digest,
      campaign_post_id,
      campaign_id,
      campaign_event_id,
      referrer_address,
      campaign_owner_address,
      campaign_owner_reward_percentage,
      campaign_referral_reward_percentage,
      campaign_referee_reward_percentage,
      code,
      status,
      campaign_package_id,
      campaign_oracle_object_id,
      campaign_fee_object_id,
      campaign_secret_object_id,
      price_mist,
      created_at,
      updated_at
    } = req.body;

    //console.log('in refer mutatedb', req.body);

    try {
      const tx = await prisma.campaign_referrals.upsert({
        where: {
          identifier: {
            referrer_address: referrer_address,
            campaign_event_id: campaign_event_id
          }
        },
        update: {
          digest,
          campaign_id,
          campaign_post_id,
          campaign_event_id,
          referrer_address,
          campaign_owner_address,
          campaign_owner_reward_percentage: parseInt(campaign_owner_reward_percentage),
          campaign_referral_reward_percentage: parseInt(campaign_referral_reward_percentage),
          campaign_referee_reward_percentage: parseInt(campaign_referee_reward_percentage),
          code,
          status,
          campaign_package_id,
          campaign_oracle_object_id,
          campaign_fee_object_id,
          campaign_secret_object_id,
          price_mist,
          created_at,
          updated_at
        },
        create: {
          digest,
          campaign_id,
          campaign_post_id,
          campaign_event_id,
          referrer_address,
          campaign_owner_address,
          campaign_owner_reward_percentage: parseInt(campaign_owner_reward_percentage),
          campaign_referral_reward_percentage: parseInt(campaign_referral_reward_percentage),
          campaign_referee_reward_percentage: parseInt(campaign_referee_reward_percentage),
          code,
          status,
          campaign_package_id,
          campaign_oracle_object_id,
          campaign_fee_object_id,
          campaign_secret_object_id,
          price_mist,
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

