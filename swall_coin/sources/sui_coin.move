
#[allow(unused_use)]
module swall_coin::sui_coin;


use sui::coin::{Self};
use sui::url;
public struct SUI_COIN has drop {}

#[allow(unused_const)]
/// The amount of Mist per Sui token based on the fact that mist is
/// 10^-9 of a Sui token
const MIST_PER_SUI: u64 = 1_000_000_000;

// The total supply of Sui denominated in Mist (10 Billion * 10^9)
//const TOTAL_SUPPLY_MIST: u64 = 10_000_000_000_000_000_000;

fun init(witness: SUI_COIN, ctx: &mut TxContext) {
    let (treasury, metadata) = coin::create_currency(
            witness,
            9,
            b"SUI_COIN",
            b"SUI SWALL",
            b"SUI EQUIVALENT in Swall Test Network",
            option::some(url::new_unsafe_from_bytes(b"https://gnjx74jylvco0rku.public.blob.vercel-storage.com/coin/XtWgMAJ-On2hYyvl7FCw23e03YM2jALpmNerLe.png")),
            ctx,
    );
    transfer::public_freeze_object(metadata);
    transfer::public_transfer(treasury, ctx.sender())
}

