/*
/// Module: swall
module swall::swall;
*/
#[allow(unused_use)]
// #[lint_allow(self_transfer)]
module swall_channel::channel {
   // use sui::object::{Self, ID, UID};
    use std::string::{Self, String};
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use sui::object_table::{Self, ObjectTable};
    use sui::balance::{Self, Balance};
    use sui::tx_context::{sender};
    use sui::clock::{Self, Clock};
    use swall_channel::protocol::{Self, ChannelProtocolFee};
    use sui::event;
    use std::debug;
    use swall_channel::channel_price::getChannelPrice;
    use swall_channel::subject::{Self, Interval};
    use swall_channel::subject::get_subject_fee;
    use sui::package;
    // Removed invalid use statement
    use swall_channel::channel_oracle::{Self, ChannelOracle};
    // use swall_oracle::swall_oracle::{Self, SwallOracle};

    const SUI_MIST: u64 = 1_000_000_000;
    // struct Channel has key {
    //     id: UID,
    //     owner: address,
    public struct Channel has key {
        id: UID,
        owner: address,
        name: String,
        description: String,
        avatar: String,
    }

    public struct ChannelFeeCap has key, store { id: UID }

    public struct ChannelPool has key {
        id: UID,
        channel_id: ID,
        initial_price: u64,
        price: u64,
        last_price: u64,
        balance: Balance<SUI>,
        owner: address,
        param: Param,
        no_of_licenses: u64,
        licenses: ObjectTable<address, LicenseMetadata>,
    }

    public struct License has key, store {
        id: UID,
        channel_id: ID,
        price: u64,
        owner: address,
        timestamp_ms: u64
    }

    public struct LicenseMetadata has key, store {
        id: UID,
        license_id: ID,
        channel_pool_id: ID,
        price: u64,
        owner: address,
        timestamp_ms: u64
    }

    public struct ChannelCreated has copy, drop {
        id: ID,
        channel_id: ID,
        channel_pool_id: ID,
        owner: address,
        name: String,
        description: String,
        avatar: String,
        timestamp_ms: u64
    }

    public struct LicenseCreated has copy, drop {
        license_id: ID,
        channel_pool_id: ID,
        price: u64,
        buyer: address,
        buy_protocol_fee: u64,
        buy_subject_fee: u64,
        coefficient: u64,
        timestamp_ms: u64
    }

    public struct LicenseSold has copy, drop {
        license_id: ID,
        channel_pool_id: ID,
        price: u64,
        sell_subject_fee: u64,
        sell_protocol_fee: u64,
        coefficient: u64,
        seller: address,
        timestamp_ms: u64
    }

    public struct ParamUpdated has copy, drop {
        old_buy_protocol_fee: u64,
        old_sell_protocol_fee: u64,
        old_buy_subject_fee: u64,
        old_coefficient: u64,
        new_buy_protocol_fee: u64,
        new_sell_protocol_fee: u64,
        new_buy_subject_fee: u64,
        new_coefficient: u64,
        timestamp_ms: u64
    }

    public struct Param has store {
        buy_protocol_fee: u64,
        sell_protocol_fee: u64,
        buy_subject_fee: u64,
        coefficient: u64,
    }

    public struct ChannelFeeUsd has key, store {
        id: UID,
        price: u64,
        address: address,
        last_update: u64,
    }

    const INSUFFICIENT_FUND: u64 = 1;
    const LICENSE_EXISTS: u64 = 3;
    const NEW_COEFFICIENT_TOO_SMALL: u64 = 4;
    const LICENSE_NOT_FOUND: u64 = 5;
    const BUY_SUBJECT_FEE_TOO_HIGH: u64 = 6;
    const BUY_PROTOCOL_FEE_TOO_HIGH: u64 = 8;
    const SELL_PROTOCOL_FEE_TOO_HIGH: u64 = 9;
    const COEFFICIENT_TOO_HIGH: u64 = 10;
    const COEFFICIENT_TOO_LOW: u64 = 11;
    const BUY_SUBJECT_FEE_TOO_LOW: u64 = 12;
    const BUY_PROTOCOL_FEE_TOO_LOW: u64 = 14;
    const SELL_PROTOCOL_FEE_TOO_LOW: u64 = 15;

    public struct CHANNEL has drop {}

    fun init(otw: CHANNEL, ctx: &mut TxContext) {
        // Claim the `Publisher` for the package!
        let publisher = package::claim(otw, ctx);
        transfer::public_transfer(publisher, sender(ctx));
        // transfer::share_object(ChannelFeeUsd {
        //     id: object::new(ctx),
        //     price: 5,
        //     address: sender(ctx),
        //     last_update: 0,
        // });
        // let cap = ChannelFeeCap { id: object::new(ctx) };
        // transfer::public_transfer(cap, sender(ctx));
        // create global, make it share object
    }

    public fun update_price(
        _: &ChannelFeeCap,
        channel_fee_usd: &mut ChannelFeeUsd,
        new_price: u64,
        timestamp: u64,
        ctx: &mut TxContext
    ) {
        channel_fee_usd.price = new_price;
        channel_fee_usd.last_update = timestamp;
        channel_fee_usd.address = sender(ctx);
    }

    public entry fun create_channel(
        name: vector<u8>, 
        description: vector<u8>, 
        avatar: vector<u8>,
        channel_protocol_fee: &ChannelProtocolFee,
        payment: Coin<SUI>,
        channel_oracle: &ChannelOracle,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let id = object::new(ctx);
        let inner_id = object::uid_to_inner(&id);
        let pool_id = object::new(ctx);
        let inner_pool_id = object::uid_to_inner(&pool_id);
        let license_id = object::new(ctx);
        let inner_license_id = object::uid_to_inner(&license_id);
        let license_metadata_id = object::new(ctx);

        let param = Param {
            buy_protocol_fee: 5,
            sell_protocol_fee: 5,
            buy_subject_fee: 5,
            coefficient: 10,
        };
        let value = coin::value(&payment);
        let _price_with_mist = channel_oracle::get_price(channel_oracle);
        let channel_fee_sui = protocol::get_channel_protocol_fee_price(channel_protocol_fee) * SUI_MIST * SUI_MIST / _price_with_mist;

        debug::print(&value);
        debug::print(&channel_fee_sui);
        assert!(value >= channel_fee_sui, INSUFFICIENT_FUND);

        let channel = Channel {
            id: id,
            owner: sender(ctx),
            name: string::utf8(name),
            description: string::utf8(description),
            avatar: string::utf8(avatar),
        };

        let mut channel_pool = ChannelPool {
            id: pool_id,
            channel_id: inner_id,
            initial_price: 0,
            price: 0,
            last_price: 0,
            balance: balance::zero(),
            owner: sender(ctx),
            param: param,
            no_of_licenses: 0,
            licenses: object_table::new(ctx),
        };
        event::emit(
            ChannelCreated {
                id: inner_id,
                channel_id: inner_id,
                channel_pool_id: inner_pool_id,
                owner: sender(ctx),
                name: string::utf8(name),
                description: string::utf8(description),
                avatar: string::utf8(avatar),
                timestamp_ms: clock.timestamp_ms(),
            }
        );
        let license = License {
            id: license_id,
            channel_id: inner_id,
            price: 0,
            owner: sender(ctx),
            timestamp_ms: clock.timestamp_ms(),
        };
        let license_metadata = LicenseMetadata {
            id: license_metadata_id,
            license_id: inner_license_id,
            channel_pool_id: inner_pool_id,
            price: 0,
            owner: sender(ctx),
            timestamp_ms: clock.timestamp_ms(),
        };
        event::emit(
            LicenseCreated {
                license_id: inner_license_id,
                channel_pool_id: inner_pool_id,
                price: 0,
                buyer: sender(ctx),
                buy_protocol_fee: channel_pool.param.buy_protocol_fee,
                buy_subject_fee: channel_pool.param.buy_subject_fee,
                coefficient: channel_pool.param.coefficient,
                timestamp_ms: clock.timestamp_ms(),
            }
        );
        // debug::print(&sender(ctx));
        // debug::print(&license_metadata);
        // channel create event
        object_table::add(&mut channel_pool.licenses, sender(ctx), license_metadata);
        channel_pool.no_of_licenses = 1;
        channel_pool.price = getChannelPrice(1, 10);
        transfer::public_transfer( payment, protocol::get_channel_protocol_fee_wallet(channel_protocol_fee));
        transfer::transfer( license, sender(ctx));
        transfer::transfer( channel, sender(ctx));
        transfer::share_object(channel_pool);
    }

    public fun update_param(_: &Channel, pool: &mut ChannelPool, 
            buy_protocol_fee: u64, 
            sell_protocol_fee: u64, 
            buy_subject_fee: u64, 
            coefficient: u64, 
            clock: &Clock) {
        assert!(buy_protocol_fee <= 20, BUY_PROTOCOL_FEE_TOO_HIGH);
        assert!(buy_protocol_fee >= 1, BUY_PROTOCOL_FEE_TOO_LOW);
        
        assert!(buy_subject_fee <= 20, BUY_SUBJECT_FEE_TOO_HIGH);
        assert!(buy_subject_fee >= 1, BUY_SUBJECT_FEE_TOO_LOW);
        
        assert!(sell_protocol_fee <= 20, SELL_PROTOCOL_FEE_TOO_HIGH);
        assert!(sell_protocol_fee >= 1, SELL_PROTOCOL_FEE_TOO_LOW);

        assert!(coefficient >= pool.param.coefficient, NEW_COEFFICIENT_TOO_SMALL);
        assert!(coefficient <= 100, COEFFICIENT_TOO_HIGH);
        assert!(coefficient >= 1, COEFFICIENT_TOO_LOW);

        pool.param.buy_protocol_fee = buy_protocol_fee;
        pool.param.sell_protocol_fee = sell_protocol_fee;
        pool.param.buy_subject_fee = buy_subject_fee;
        pool.param.coefficient = coefficient;
        event::emit(ParamUpdated{
            old_buy_protocol_fee: pool.param.buy_protocol_fee,
            old_sell_protocol_fee: pool.param.sell_protocol_fee,
            old_buy_subject_fee: pool.param.buy_subject_fee,
            old_coefficient: pool.param.coefficient,
            new_buy_protocol_fee: buy_protocol_fee,
            new_sell_protocol_fee: sell_protocol_fee,
            new_buy_subject_fee: buy_subject_fee,
            new_coefficient: coefficient,
            timestamp_ms: clock::timestamp_ms(clock),
        })
    }

    public entry fun buy_license(
        channel_protocol_fee: &ChannelProtocolFee,
        mut payment: Coin<SUI>, 
        channel_pool: &mut ChannelPool, 
        clock: &Clock,
        ctx: &mut TxContext) {
            let licenseExists = object_table::contains(&channel_pool.licenses, sender(ctx));
            assert!(!licenseExists, LICENSE_EXISTS);
            let license_id = object::new(ctx);
            let inner_license_id = object::uid_to_inner(&license_id);
            let license_metadata_id = object::new(ctx);

            let value = coin::value(&payment);
            let current_price = getChannelPrice(channel_pool.no_of_licenses, channel_pool.param.coefficient);
            assert!(value >= current_price, INSUFFICIENT_FUND);
            
            let license_subject_fee_percent = channel_pool.param.buy_subject_fee;
            let subjectFee = current_price * license_subject_fee_percent / 100;
            let subject_coin = coin::split(&mut payment, subjectFee, ctx);
            transfer::public_transfer(subject_coin, channel_pool.owner);

            let protocol_fee_percent = channel_pool.param.buy_protocol_fee;
            let protocolFee = current_price * protocol_fee_percent / 100;
            let protocol_coin = coin::split(&mut payment, protocolFee, ctx);
            transfer::public_transfer(protocol_coin, protocol::get_channel_protocol_fee_wallet(channel_protocol_fee));

            //let amount = current_price + subjectFee + protocolFee;
            let price_coin = coin::split(&mut payment, current_price - subjectFee - protocolFee, ctx);
            balance::join(&mut channel_pool.balance, coin::into_balance(price_coin));
            
            //debug::print(&channel_pool.balance);
            //transfer::public_transfer(coin::split(&mut payment, current_price, ctx), object::uid_to_address(&pool.id));
            //transfer::public_transfer(coin::split(&mut payment, subjectFee, ctx), channel_pool.owner);
            transfer::public_transfer(payment, tx_context::sender(ctx));

            let license = License {
                id: license_id,
                channel_id: object::uid_to_inner(&channel_pool.id),
                price: 0,
                owner: sender(ctx),
                timestamp_ms: clock.timestamp_ms(),
            };
            let license_metadata = LicenseMetadata {
                id: license_metadata_id,
                license_id: inner_license_id,
                channel_pool_id: object::uid_to_inner(&channel_pool.id),
                price: current_price,
                owner: sender(ctx),
                timestamp_ms: clock.timestamp_ms(),
            };
            event::emit(
                LicenseCreated {
                    license_id: inner_license_id,
                    channel_pool_id: object::uid_to_inner(&channel_pool.id),
                    price: current_price,
                    buyer: sender(ctx),
                    buy_subject_fee: license_subject_fee_percent,
                    buy_protocol_fee: protocol_fee_percent,
                    coefficient: channel_pool.param.coefficient,
                    timestamp_ms: clock.timestamp_ms(),
                }
            );
            object_table::add(&mut channel_pool.licenses, sender(ctx), license_metadata);
            channel_pool.no_of_licenses = channel_pool.no_of_licenses + 1;
            channel_pool.last_price = current_price;
            channel_pool.price = getChannelPrice(channel_pool.no_of_licenses, channel_pool.param.coefficient);
            transfer::transfer(license, sender(ctx));
        }
    
    public entry fun sell_license(
        channel_protocol_fee: &ChannelProtocolFee,
        channel_pool: &mut ChannelPool, 
        clock: &Clock, 
        interval: &Interval,
        ctx: &mut TxContext) {
            let licenseExists = object_table::contains(&channel_pool.licenses, sender(ctx));
            assert!(licenseExists, LICENSE_NOT_FOUND);
             
            let bought_ms = object_table::borrow(&channel_pool.licenses, sender(ctx)).timestamp_ms;
            let sold_ms = clock::timestamp_ms(clock);
            let sell_subject_fee_percent = get_subject_fee(interval, bought_ms, sold_ms);

            let protocol_fee_percent = channel_pool.param.sell_protocol_fee;
            let coefficient = channel_pool.param.coefficient;

            let current_price = getChannelPrice(channel_pool.no_of_licenses - 1, coefficient);
            let subjectFee = current_price * sell_subject_fee_percent / 100;
            let protocolFee = current_price * protocol_fee_percent / 100;

            // debug::print(&channel_pool.balance);
            // debug::print(&current_price);
            // debug::print(&subjectFee);
            // debug::print(&protocolFee);
            // remove coin from pool
            let mut revenue = balance::split(&mut channel_pool.balance, current_price -  subjectFee -  protocolFee);

            let subject = balance::split(&mut revenue, subjectFee);
            let subject_coin = coin::from_balance(subject, ctx);
            let protocol = balance::split(&mut revenue, protocolFee);
            let protocol_coin = coin::from_balance(protocol, ctx);

            let revenue_coin = coin::from_balance(revenue, ctx);

            transfer::public_transfer(revenue_coin, sender(ctx));
            transfer::public_transfer(subject_coin, channel_pool.owner);
            transfer::public_transfer(protocol_coin, protocol::get_channel_protocol_fee_wallet(channel_protocol_fee));

            let licensenft = object_table::remove(&mut channel_pool.licenses, sender(ctx));
            
            let LicenseMetadata {
                id: license_id,
                license_id:  _,
                channel_pool_id:  _,
                price: _,
                owner: _,
                timestamp_ms: _
            } = licensenft;
            let inner_license_id = object::uid_to_inner(&license_id);
            
            event::emit(LicenseSold{
                license_id: inner_license_id,
                channel_pool_id: object::uid_to_inner(&channel_pool.id),
                price: current_price,
                seller: sender(ctx),
                sell_subject_fee: sell_subject_fee_percent,
                sell_protocol_fee: protocol_fee_percent,
                coefficient: coefficient,
                timestamp_ms: clock.timestamp_ms(),
            });
            object::delete(license_id);
            channel_pool.no_of_licenses = channel_pool.no_of_licenses - 1;
            channel_pool.last_price = current_price;
            channel_pool.price = getChannelPrice(channel_pool.no_of_licenses, channel_pool.param.coefficient);    
    }

    #[test_only]
    public fun init_for_testing(otw: CHANNEL, ctx: &mut TxContext) {
        init(otw, ctx);
    }

    #[test_only]
    public fun fetch_channel_fee_usd(ctx: &mut TxContext) {
        let price = ChannelFeeUsd {
            id: object::new(ctx),
            address: ctx.sender(),
            price: 5,
            last_update: 0
        };
        transfer::share_object(price);
    }

}
