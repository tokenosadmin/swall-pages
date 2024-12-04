import { Infer, array, coerce, integer, object, string } from "superstruct";


export const CommonResponse = object({
  txDigest: string(),
})
export type CommonResponse = Infer<typeof CommonResponse>

export const ChannelRequest = object({
  multisigAddress: string(),
  coin_count: string(),
  name: string(),
  description: string(),
  channelFeeMIST: string(),
  suiUSDMIST: string(),
  avatar: string(),
  protocol_destination: string()
})
export type ChannelRequest = Infer<typeof ChannelRequest>

export const ChannelResponse = object({
  txDigest: string(),
  channel: object(),
  license: object()
})
export type ChannelResponse = Infer<typeof ChannelResponse>


// export const LicenseRequest = object({
//   multisigAddress: string(),
//   coin_count: string(),
//   channel_pool_id: string()
// })
// export type LicenseRequest = Infer<typeof LicenseRequest>

export const LicenseResponse = object({
  txDigest: string(),
  license: object()
})
export type LicenseResponse = Infer<typeof LicenseResponse>

export const BuyLicenseRequest = object({
  multisigAddress: string(),
  protocol_destination: string(),
  coin_count: string(),
  channel_pool_id: string(),
})
export type BuyLicenseRequest = Infer<typeof BuyLicenseRequest>

export const SellLicenseRequest = object({
  multisigAddress: string(),
  protocol_destination: string(),
  channel_pool_id: string(),
})
export type SellLicenseRequest = Infer<typeof SellLicenseRequest>

export const WithdrawRequest = object({
  multisigAddress: string(),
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
