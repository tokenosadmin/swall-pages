import prisma from "lib/prisma";
import type { NextApiRequest, NextApiResponse } from 'next'


export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {

    let result;
    try {
        if (req.method === 'POST') {
            const {
              digest,
              owner,
              pubkey,
              event_id,
              current_address,
              campaign_name,
              campaign_end_date,
              campaign_start_date,
              post_event_id,
              channel_event_id,
              ad_image,
              cta_header,
              cta_description,
              cta_button,
              destination_url,
              budget_usd,
              budget_token_mist_value,
              price_token_mist,
              token_mist_value_per_claim,
              payment_token_type,
              number_of_target_referees,
              campaign_owner_reward_percentage,
              campaign_referral_reward_percentage,
              campaign_referee_reward_percentage,
              campaign_post_id,
              campaign_id,
              campaign_package_id,
              campaign_oracle_id,  
              campaign_oracle_cap_id,
              campaign_fee_id,
              status,
              created_at,
              updated_at
            } = req.body;
           console.log('in campaign mutatedb ' + JSON.stringify(req.body))
        
            try {
              const tx = await prisma.campaigns.upsert({
                where: {
                  // Use your @@unique fields here as a composite identifier
                  digest: digest
                },
                update: {
                  // Fields to update if the account exists
                    digest,
                    owner,
                    pubkey,
                    event_id,
                    current_address,
                    campaign_name,
                    campaign_end_date,
                    campaign_start_date,
                    post_event_id,
                    channel_event_id,
                    ad_image,
                    cta_header,
                    cta_description,
                    cta_button,
                    destination_url,
                    budget_usd,
                    budget_token_mist_value,
                    token_mist_value_per_claim,
                    price_token_mist,
                    payment_token_type,
                    number_of_target_referees: parseInt(number_of_target_referees),
                    campaign_owner_reward_percentage: parseInt(campaign_owner_reward_percentage),
                    campaign_referral_reward_percentage: parseInt(campaign_referral_reward_percentage),
                    campaign_referee_reward_percentage: parseInt(campaign_referee_reward_percentage),
                    campaign_post_id,
                    campaign_id,
                    campaign_package_id,
                    campaign_oracle_id,
                    campaign_fee_id,
                    campaign_oracle_cap_id,
                    status,
                    created_at,
                    updated_at
                },
                create: {
                  // Fields to create a new account if it doesn't exist
                  digest,
                  owner,
                  pubkey,
                  event_id,
                  current_address,
                  campaign_name,
                  campaign_end_date,
                  campaign_start_date,
                  post_event_id,
                  channel_event_id,
                  ad_image,
                  cta_header,
                  cta_description,
                  cta_button,
                  destination_url,
                  budget_usd,
                  budget_token_mist_value,
                  price_token_mist,
                  token_mist_value_per_claim,
                  payment_token_type,
                  number_of_target_referees: parseInt(number_of_target_referees),
                  campaign_owner_reward_percentage: parseInt(campaign_owner_reward_percentage),
                  campaign_referral_reward_percentage: parseInt(campaign_referral_reward_percentage),
                  campaign_referee_reward_percentage: parseInt(campaign_referee_reward_percentage),
                  campaign_post_id,
                  campaign_id,
                  campaign_package_id,
                  campaign_oracle_id,
                  campaign_fee_id,
                  campaign_oracle_cap_id,
                  status,
                  created_at,
                  updated_at
                },
              });
              res.status(200).json(tx);
            } catch (error) {
              console.error("Failed to upsert campaign:", error);
              res.status(500).json({ error: "Failed to mutatedb campaign" });
            }
        } else {
            // Handle any other HTTP methods
            res.setHeader('Allow', ['POST']);
            res.status(405).end(`Method ${req.method} Not Allowed`);
        }
        res.status(200).json( result )
      } catch (err) {
        console.error("Failed to mutatedb campaign:", err);
        res.status(500).json({ err })
      }
}