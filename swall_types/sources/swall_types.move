
/// Module: swall_types
module swall_types::swall_types;

use std::debug;
use std::type_name::{Self, TypeName};
//use std::string::{Self, String};
use std::ascii::{Self, String};
use sui::event;
use sui::object_table::{Self, ObjectTable};
// For Move coding conventions, see
// https://docs.sui.io/concepts/sui-move-concepts/conventions

public struct TypeNameEvent has copy, drop {
    name: vector<u8>,
}

public struct Oracles has key, store {
    id: UID,
    oracles: ObjectTable<vector<u8>, PriceOracle>,
}

public struct PriceOracle has key, store {
    id: UID,
    price: u64,
}

public fun get_type_name<T>(): vector<u8> {
    let type_name: TypeName = type_name::get<T>();
    //let address = type_name::get_address(&type_name);
    let typeBytes = ascii::into_bytes(type_name.into_string());
    //let str = string::utf8(typeBytes);
    debug::print(&typeBytes);
    //debug::print(&address);
    event::emit(TypeNameEvent {
        name: typeBytes,
    });
    typeBytes
}

public fun get_price_oracle<T>(oracles: &Oracles): u64 {
    let type_name = get_type_name<T>();
    let price_oracle: &PriceOracle = object_table::borrow(&oracles.oracles, type_name);
    price_oracle.price
}

public fun add_price_oracle<T>(oracles: &mut Oracles, ctx: &mut TxContext) {
    let type_name = get_type_name<T>();
    let price_oracle = PriceOracle {
        id: object::new(ctx),
        price: 0,
    };
    object_table::add(&mut oracles.oracles, type_name, price_oracle);
}

public fun get_type_name_original<T>(): String {
    let type_name: TypeName = type_name::get_with_original_ids<T>();
    let typeBytes = ascii::into_bytes(type_name.into_string());
    //let str = string::utf8(typeBytes);
    debug::print(&typeBytes);
    event::emit(TypeNameEvent {
        name: typeBytes,
    });
    type_name.into_string()
} 
