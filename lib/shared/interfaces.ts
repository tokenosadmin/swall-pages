import { Infer, array, coerce, integer, object, string } from "superstruct";


export const CommonResponse = object({
  txDigest: string(),
})
export type CommonResponse = Infer<typeof CommonResponse>

export const CampaignRequest = object({
  typeName: string(),
  multisigAddress: string(),
  budget: string(),
  coin_count: string(),
  paymentTokenMist: string(),
  name: string(),
  post_id: string(),
  channel_id: string(),
  ad_banner: string(),
  cta_header: string(),
  cta_description: string(),
  cta_action: string(),
  destination_url: string(),
  campaign_owner_reward_percentage: string(),
  campaign_referral_reward_percentage: string(),
  campaign_referee_reward_percentage: string(),
  campaign_end_date: string(),
  campaign_start_date: string(),
  no_of_target_referees: string(),
  link: string()
})
export type CampaignRequest = Infer<typeof CampaignRequest>

export const CampaignResponse = object({
  txDigest: string(),
  campaign: object(),
  referral: object(),
  topup: object()
})
export type CampaignResponse = Infer<typeof CampaignResponse>

export const ChannelRequest = object({
  multisigAddress: string(),
  coin_count: string(),
  name: string(),
  description: string(),
  avatar: string(),
  typeName: string(),
  paymentTokenMist: string(),
})
export type ChannelRequest = Infer<typeof ChannelRequest>

export const ChannelResponse = object({
  txDigest: string(),
  channel: object(),
  license: object()
})
export type ChannelResponse = Infer<typeof ChannelResponse>

export const CampaignTopUpRequest = object({
  typeName: string(),
  multisigAddress: string(),
  coin_count: string(),
  campaign_id: string(),
  paymentTokenMist: string(),
  topup_amount_usd: string(),
  campaign_protocol_fee_id: string(),
  campaign_oracle_id: string(),
  link: string()
})
export type CampaignTopUpRequest = Infer<typeof CampaignTopUpRequest>

export const CampaignTopUpResponse = object({
  txDigest: string(),
  topup: object()
})
export type CampaignTopUpResponse = Infer<typeof CampaignTopUpResponse>

export const CampaignReferRequest = object({
  multisigAddress: string(),
  campaign_id: string(),
  link: string()
})
export type CampaignReferRequest = Infer<typeof CampaignReferRequest>

export const CampaignReferResponse = object({
  txDigest: string(),
  referral: object()
})
export type CampaignReferResponse = Infer<typeof CampaignReferResponse>

export const CampaignClaimRequest = object({
  multisigAddress: string(),
  referral_address: string(),
  output: string(),
  input: string(),
  public_key: string(),
  proof: string(),
  campaign_id: string(),
  campaign_package_id: string(),
  coin_type: string()
})
export type CampaignClaimRequest = Infer<typeof CampaignClaimRequest>

export const CampaignClaimResponse = object({
  txDigest: string(),
  claim: object()
})
export type CampaignClaimResponse = Infer<typeof CampaignClaimResponse> 

export const LicenseResponse = object({
  txDigest: string(),
  license: object()
})
export type LicenseResponse = Infer<typeof LicenseResponse>

export const BuyLicenseRequest = object({
  multisigAddress: string(),
  channel_package_object_id: string(),
  channel_oracle_id: string(),
  channel_fee_object_id: string(),
  coin_count: string(),
  channel_pool_id: string(),
  paymentTokenMist: string(),
  typeName: string(),
})
export type BuyLicenseRequest = Infer<typeof BuyLicenseRequest>

export const SellLicenseRequest = object({
  multisigAddress: string(),
  channel_package_object_id: string(),
  channel_fee_object_id: string(),
  channel_oracle_id: string(),
  channel_interval_object_id: string(),
  channel_pool_id: string(),
  typeName: string(),
})
export type SellLicenseRequest = Infer<typeof SellLicenseRequest>

export const WithdrawRequest = object({
  multisigAddress: string(),
  decimals: string(),
  typeName: string(),
  amount: string(),
  recipientAddress: string(),
  coin_count: string(),
})
export type WithdrawRequest = Infer<typeof WithdrawRequest>

export const AddRequest = object({
  x: integer(),
  y: integer(),
  multisigAddress: string(),
});
export type AddRequest = Infer<typeof AddRequest>;

export const AddResult = object({
  result: coerce(integer(), string(), (value) => parseInt(value)),
});
export type AddResult = Infer<typeof AddResult>;

export const AddResponse = object({
  ...AddResult.schema,
  txDigest: string(),
});
export type AddResponse = Infer<typeof AddResponse>;

export const RecentTxsResponse = object({
  txDigests: array(string()),
});
export type RecentTxsResponse = Infer<typeof RecentTxsResponse>;
