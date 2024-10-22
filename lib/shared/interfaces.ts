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
  avatar: string(),
  protocol_destination: string()
})
export type ChannelRequest = Infer<typeof ChannelRequest>

export const BuyRequest = object({
  name: string(),
  global: string(),
  bio: string(),
  avatar: string(),
  impact: string()
})
export type BuyRequest = Infer<typeof BuyRequest>

export const SellRequest = object({
  name: string(),
  global: string(),
  bio: string(),
  avatar: string(),
  impact: string()
})
export type SellRequest = Infer<typeof SellRequest>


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
