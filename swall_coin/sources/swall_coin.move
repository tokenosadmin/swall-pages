
#[allow(unused_use)]
module swall_coin::swall_coin;

use sui::coin::{Self};

public struct SWALL_COIN has drop {}

#[allow(unused_const)]
/// The amount of Mist per Sui token based on the fact that mist is
/// 10^-9 of a Sui token
const MIST_PER_SWALL: u64 = 1_000_000_000;

fun init(witness: SWALL_COIN, ctx: &mut TxContext) {
    let (treasury, metadata) = coin::create_currency(
            witness,
            9,
            b"SWALL_COIN",
            b"SWALL",
            b"",
            option::none(),
            ctx,
    );
    transfer::public_freeze_object(metadata);
    transfer::public_transfer(treasury, ctx.sender())
}


