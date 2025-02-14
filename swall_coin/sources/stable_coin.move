
/// Module: multi

#[allow(unused_use)]
module swall_coin::stable_coin;
// For Move coding conventions, see
// https://docs.sui.io/concepts/sui-move-concepts/conventions
public struct STABLE_COIN has drop {}

use sui::coin::{Self, Coin};
use sui::url;
/// The amount of Mist per Sui token based on the fact that mist is
/// 10^-9 of a Sui token
#[allow(unused_const)]
const MIST_PER_STABLE: u64 = 1_000_000;

// The total supply of Sui denominated in whole Sui tokens (10 Billion)
//const TOTAL_SUPPLY_STABLE: u64 = 10_000_000_000;

// The total supply of Sui denominated in Mist (10 Billion * 10^9)
//const TOTAL_SUPPLY_MIST: u64 = 10_000_000_000_000_000_000;
#[allow(lint(self_transfer))]
fun init(witness: STABLE_COIN, ctx: &mut TxContext) {
    let (treasury, metadata) = coin::create_currency(
            witness,
            6,
            b"USD_COIN",
            b"USDC SWALL",
            b"USDC EQUIVALENT in Swall Test Network",
            option::some(url::new_unsafe_from_bytes(b"https://gnjx74jylvco0rku.public.blob.vercel-storage.com/coin/XtWgMAJ-On2hYyvl7FCw23e03YM2jALpmNerLe.png")),
            ctx,
    );
    transfer::public_freeze_object(metadata);
    transfer::public_transfer(treasury, ctx.sender())
}