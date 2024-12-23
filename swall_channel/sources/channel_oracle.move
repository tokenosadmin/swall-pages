/*
/// Module: swall_oracle
module swall_oracle::swall_oracle;
*/

/*
/// Module: oracle
module oracle::oracle;
*/
module swall_channel::channel_oracle {
    use std::string::String;
    use sui::event;
    use sui::tx_context::sender;
    /// Define a capability for the admin of the oracle.
    public struct ChannelOracleCap has key, store { id: UID }

    public struct CHANNEL_ORACLE has drop {}

    /// Define a struct for the SUI USD price oracle
    public struct ChannelOracle has key, store {
        id: UID,
        /// The address of the oracle.
        address: address,
        /// The name of the oracle.
        name: String,
        /// The description of the oracle.
        description: String,
        /// The current price of SUI in USD.
        price: u64,
        /// The timestamp of the last update.
        last_update: u64,
    }

    public struct PriceUpdated has drop, copy {
        price: u64,
        timestamp: u64,
    }

    fun init(_channel_oracle: CHANNEL_ORACLE, ctx: &mut TxContext) {
         // Claim ownership of the one-time witness and keep it

        let cap = ChannelOracleCap { id: object::new(ctx) }; // Create a new admin capability object
        transfer::share_object(ChannelOracle {
            id: object::new(ctx),
            address: sender(ctx),
            name: b"ChannelOracle".to_string(),
            description: b"A Channel Oracle.".to_string(),
            price: 3141200000,
            last_update: 0,
        });
        transfer::public_transfer(cap, ctx.sender()); // Transfer the admin capability to the sender.
    }

    /// Update the SUI USD price
    public fun update_price(
        _: &ChannelOracleCap,
        oracle: &mut ChannelOracle,
        new_price: u64,
        timestamp: u64
    ) {
        oracle.price = new_price;
        oracle.last_update = timestamp;
        event::emit(PriceUpdated {
            price: new_price,
            timestamp: timestamp,
        });
    }

    /// Get the current SUI USD price
    public fun get_price(oracle: &ChannelOracle): u64 {
        oracle.price
    }

    /// Get the last update timestamp
    public fun get_last_update(oracle: &ChannelOracle): u64 {
        oracle.last_update
    }

    #[test_only]
    public fun fetch_channel_oracle(ctx: &mut TxContext) {
        let channel_oracle = ChannelOracle {
            id: object::new(ctx),
            address: ctx.sender(),
            name: b"ChannelOracle".to_string(),
            description: b"A Channel Oracle.".to_string(),
            price: 2500000000,
            last_update: 0
        };
        transfer::share_object(channel_oracle);
    }
}

