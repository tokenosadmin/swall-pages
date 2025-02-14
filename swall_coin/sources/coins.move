
#[allow(unused_use)]
module swall_coin::coins {
    use sui::balance::{Self, Balance};
    use sui::coin::{Self, TreasuryCap, CoinMetadata};
    use std::string::{Self, String};
    use std::type_name::{Self, TypeName};
    use std::ascii::{Self};
    use sui::event;
    use sui::clock::{ Clock };

    const TOKEN_MIST: u64 = 1_000_000;

    public struct CoinPool<phantom T> has key, store {
        id: UID,
        balance: Balance<T>,
    }

    public struct PoolCreated has copy, drop {
        id: ID,
        type_name: String,
        balance_mist: u64,
        decimals: u8,
        timestamp: u64,
    }

    public struct PoolTopUped has copy, drop {
        id: ID,
        type_name: String,
        amount_mist: u64,
        pool_id: ID,
        decimals: u8,
    }

    public struct PoolClaimed has copy, drop {
        id: ID,
        type_name: String,
        amount_mist: u64,
        pool_id: ID,
        recipient: address,
        decimals: u8,
    }

    public fun create_pool<T>(treasury_cap: &mut TreasuryCap<T>, 
    metadata: &CoinMetadata<T>, clock: &Clock, ctx: &mut TxContext) {

        let multiplier = get_multiplier(metadata);
        let balance = coin::mint_balance(treasury_cap, TOKEN_MIST * multiplier);
        let type_name: TypeName = type_name::get<T>();
        let typeBytes = ascii::into_bytes(type_name.into_string());
        let str = string::utf8(typeBytes);
        let pool  = CoinPool<T> {
            id: object::new(ctx),
            balance: balance,
        };
        event::emit({
            PoolCreated {
                id: object::uid_to_inner(&pool.id),
                type_name: str,
                balance_mist: TOKEN_MIST * multiplier,
                decimals: coin::get_decimals(metadata),
                timestamp: clock.timestamp_ms(),
            }
        });
        transfer::share_object(pool);
    }

    public fun claim<T> (pool: &mut CoinPool<T>, recipient: address, amount: u64, metadata: &CoinMetadata<T>, ctx: &mut TxContext) {
        let multiplier = get_multiplier(metadata);
        let claim = balance::split(&mut pool.balance, amount * multiplier);
        let claim_amount = coin::from_balance(claim, ctx);
        let type_name = get_type_name<T>();
        event::emit({
            PoolClaimed {
                id: object::uid_to_inner(&pool.id),
                type_name: type_name,
                amount_mist: 10 * multiplier,
                pool_id: object::uid_to_inner(&pool.id),
                recipient: recipient,
                decimals: coin::get_decimals(metadata),
            }
        });
        transfer::public_transfer(claim_amount, recipient);
    }

    public fun top_up<T>(
        pool: &mut CoinPool<T>,
        treasury_cap: &mut TreasuryCap<T>,
        metadata: &CoinMetadata<T>,
        amount: u64,
    ) {
        let multiplier = get_multiplier(metadata);
        let type_name = get_type_name<T>();
        event::emit({
            PoolTopUped {
                id: object::uid_to_inner(&pool.id),
                type_name: type_name,
                amount_mist: amount * multiplier,
                pool_id: object::uid_to_inner(&pool.id),
                decimals: coin::get_decimals(metadata),
            }
        });
        let minted = coin::mint_balance(treasury_cap, amount * multiplier);
        balance::join(&mut pool.balance, minted);
    }

    public fun get_multiplier<T>(metadata: &CoinMetadata<T>): u64 {
        let decimals = coin::get_decimals(metadata);
        let mut i: u8 = 0;
        let mut multiplier = 1;       
        while (i < decimals) { 
            multiplier = multiplier * 10;
            i = i + 1;
        };
        multiplier
    }


    public fun get_type_name<T>(): String {
        let type_name: TypeName = type_name::get<T>();
        let typeBytes = ascii::into_bytes(type_name.into_string());
        let str = string::utf8(typeBytes);
        str
    } 
}