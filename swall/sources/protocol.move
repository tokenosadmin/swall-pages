
#[allow(unused_use)]
module swall::protocol {
    use sui::package;
    use sui::tx_context::{sender};
    use sui::event;
    use sui::clock::{Self, Clock};

    public struct PROTOCOL has drop {}

    public struct AdminCap has key, store {
        id: UID
    }

    public struct UpdateFeeCap has key, store {
        id: UID,
        expires_at: u64,
    }


    public struct Short has store {
        short_fee_percent: u64,
        short_interval: u64,
    }

    public struct ShortLong has store {
        short_long_fee_percent: u64,
        short_long_interval: u64,
    }

    public struct Long has store {
        long_fee_percent: u64,
        long_interval: u64,
    }

    public struct LongHold has store {
        long_hold_fee_percent: u64,
        long_hold_interval: u64,
    }

    public struct Hold has store {
        hold_fee_percent: u64,
        hold_interval: u64,
    }

    public struct HoldTight has store {
        hold_tight_fee_percent: u64,
        hold_tight_interval: u64,
    }

    public struct Interval has key, store {
        id: UID,
        short: Short,
        short_long: ShortLong,
        long: Long,
        long_hold: LongHold,
        hold: Hold,
        hold_tight: HoldTight
    }

    public struct CampaignFeeCap has key, store {
        id: UID
    }

     public struct CampaignProtocolFeeUpdated has copy, drop {
        old_protocol_fee_percent: u64,
        old_protocol_fee_wallet: address,
        new_protocol_fee_percent: u64,
        new_protocol_fee_wallet: address,
        timestamp_ms: u64,
    }

    public struct CampaignProtocolFee has key, store {
        id: UID,
        protocol_fee_percent: u64,
        protocol_fee_wallet: address,
    }

    public fun get_campaign_protocol_fee_percent(cpf: &CampaignProtocolFee): u64 {
        cpf.protocol_fee_percent
    }

    public fun get_campaign_protocol_fee_wallet(cpf: &CampaignProtocolFee): address {
        cpf.protocol_fee_wallet
    }


    public struct ProtocolFeeUpdated has copy, drop {
        old_short_fee_percent: u64,
        old_short_interval: u64,
        old_short_long_fee_percent: u64,
        old_short_long_interval: u64,
        old_long_fee_percent: u64,
        old_long_interval: u64,
        old_long_hold_fee_percent: u64,
        old_long_hold_interval: u64,
        old_hold_fee_percent: u64,
        old_hold_interval: u64,
        old_hold_tight_fee_percent: u64,
        new_short_fee_percent: u64,
        new_short_interval: u64,
        new_short_long_fee_percent: u64,
        new_short_long_interval: u64,
        new_long_fee_percent: u64,
        new_long_interval: u64,
        new_long_hold_fee_percent: u64,
        new_long_hold_interval: u64,
        new_hold_fee_percent: u64,
        new_hold_interval: u64,
        new_hold_tight_fee_percent: u64,
        timestamp_ms: u64
    }

    //const ONE_MINITE: u64 = 60000;
    const ONE_DAY: u64 = 86400000;
    // const THREE_DAYS: u64 = 259200000;
    // const FIVE_DAYS: u64 = 432000000;
    // const TEN_DAYS: u64 = 864000000;
    //const THIRTY_DAYS: u64 = 2592000000;


    const UPDATE_CAP_EXPIRED: u64 = 0;
    // const FEE_TOO_SMALL: u64 = 1;
    const SOLD_EARLIER_THAN_BOUGHT: u64 = 2;

    fun init(otw: PROTOCOL, ctx: &mut TxContext) {
        // Claim the `Publisher` for the package!
        let publisher = package::claim(otw, ctx);
        transfer::public_transfer(publisher, sender(ctx));
        let admin = AdminCap {
            id: object::new(ctx),
        };
        //debug::print(&global_profiles);
        transfer::public_transfer(admin, sender(ctx));
        let short = Short {
            short_fee_percent: 20,
            short_interval: 86400000,
        };
        let short_long = ShortLong {
            short_long_fee_percent: 16,
            short_long_interval: 259200000,
        };
        let long = Long {
            long_fee_percent: 12,
            long_interval: 432000000,
        };
        let long_hold = LongHold {
            long_hold_fee_percent: 8,
            long_hold_interval: 864000000,
        };
        let hold = Hold {
            hold_fee_percent: 4,
            hold_interval: 2592000000,
        };
        let hold_tight = HoldTight {
            hold_tight_fee_percent: 1,
            hold_tight_interval: 18446744073709551615,
        };
        let interval = Interval {
            id: object::new(ctx),
            short: short,
            short_long: short_long,
            long: long,
            long_hold: long_hold,
            hold: hold,
            hold_tight: hold_tight
        };
        let campaign_protocol_fee = CampaignProtocolFee {
            id: object::new(ctx),
            protocol_fee_percent: 6,
            protocol_fee_wallet: sender(ctx),
        };
        transfer::share_object(interval);
        transfer::share_object(campaign_protocol_fee);
    }

    public fun authorize(_: &AdminCap, user: address, ctx: &mut TxContext, clock: &Clock) {
        let current_ms = clock::timestamp_ms(clock);
        let feeCap = UpdateFeeCap {
            id: object::new(ctx),
            expires_at: current_ms + ONE_DAY
        };
        //debug::print(&global_profiles);
        transfer::public_transfer(feeCap, user);
    }

    public fun update_campaign_protocol_fee(cap: &UpdateFeeCap, cpf: &mut CampaignProtocolFee,
        protocol_fee_percent: u64, protocol_fee_wallet: address,
        clock: &Clock,
    ) {
        let current = clock::timestamp_ms(clock);
        assert!(cap.expires_at > current, UPDATE_CAP_EXPIRED);
        cpf.protocol_fee_percent = protocol_fee_percent;
        cpf.protocol_fee_wallet = protocol_fee_wallet;
        event::emit(CampaignProtocolFeeUpdated {
                old_protocol_fee_percent: cpf.protocol_fee_percent,
                old_protocol_fee_wallet: cpf.protocol_fee_wallet,
                new_protocol_fee_percent: protocol_fee_percent,
                new_protocol_fee_wallet: protocol_fee_wallet,
                timestamp_ms: clock::timestamp_ms(clock),
            }
        );
    }


    public fun update_protocol_fee(cap: &UpdateFeeCap, interval: &mut Interval,
        short_fee_percent: u64, short_interval: u64,
        short_long_fee_percent: u64, short_long_interval: u64,
        long_fee_percent: u64, long_interval: u64,
        long_hold_fee_percent: u64, long_hold_interval: u64,
        hold_fee_percent: u64, hold_interval: u64, hold_tight_fee_percent: u64,
        clock: &Clock,
    ) {
        let current = clock::timestamp_ms(clock);
        assert!(cap.expires_at > current, UPDATE_CAP_EXPIRED);
        interval.short.short_fee_percent = short_fee_percent;
        interval.short.short_interval = short_interval;
        interval.short_long.short_long_fee_percent = short_long_fee_percent;
        interval.short_long.short_long_interval = short_long_interval;
        interval.long.long_fee_percent = long_fee_percent;
        interval.long.long_interval = long_interval;
        interval.long_hold.long_hold_fee_percent = long_hold_fee_percent;
        interval.long_hold.long_hold_interval = long_hold_interval;
        interval.hold.hold_fee_percent = hold_fee_percent;
        interval.hold.hold_interval = hold_interval;
        interval.hold_tight.hold_tight_fee_percent = hold_tight_fee_percent;
        event::emit( 
        ProtocolFeeUpdated {
            old_short_fee_percent: interval.short.short_fee_percent,
            old_short_interval: interval.short.short_interval,
            old_short_long_fee_percent: interval.short_long.short_long_fee_percent,
            old_short_long_interval: interval.short_long.short_long_interval,
            old_long_fee_percent: interval.long.long_fee_percent,
            old_long_interval: interval.long.long_interval,
            old_long_hold_fee_percent: interval.long_hold.long_hold_fee_percent,
            old_long_hold_interval: interval.long_hold.long_hold_interval,
            old_hold_fee_percent: interval.hold.hold_fee_percent,
            old_hold_interval: interval.hold.hold_interval,
            old_hold_tight_fee_percent: interval.hold_tight.hold_tight_fee_percent,
            new_short_fee_percent: short_fee_percent,
            new_short_interval: short_interval,
            new_short_long_fee_percent: short_long_fee_percent,
            new_short_long_interval: short_long_interval,
            new_long_fee_percent: long_fee_percent,
            new_long_interval: long_interval,
            new_long_hold_fee_percent: long_hold_fee_percent,
            new_long_hold_interval: long_hold_interval,
            new_hold_fee_percent: hold_fee_percent,
            new_hold_interval: hold_interval,
            new_hold_tight_fee_percent: hold_tight_fee_percent,
            timestamp_ms: clock::timestamp_ms(clock),
        });
    }


    public(package) fun get_protocol_fee(interval: &Interval, boght_ms: u64, sold_ms: u64) : u64  {
        let mut result: u64 = 1;
        let actual_interval = sold_ms - boght_ms;
        assert!(actual_interval >= 0, SOLD_EARLIER_THAN_BOUGHT);
        if (actual_interval <= interval.short.short_interval) {
            result = interval.short.short_fee_percent;
        };
        if (actual_interval <= interval.short_long.short_long_interval && actual_interval > interval.short.short_interval) {
            result = interval.short_long.short_long_fee_percent;
        };
        if (actual_interval <= interval.long.long_interval && actual_interval > interval.short_long.short_long_interval) {
            result = interval.long.long_fee_percent;
        };
        if (actual_interval <= interval.long_hold.long_hold_interval && actual_interval > interval.long.long_interval) {
            result = interval.long_hold.long_hold_fee_percent;
        };
        if (actual_interval <= interval.hold.hold_interval && actual_interval > interval.long_hold.long_hold_interval) {
            result = interval.hold.hold_fee_percent;
        };
        (result)
    }

    public fun get_short(interval: &Interval): (u64, u64, u64, u64, u64, u64, u64, u64, u64, u64, u64, u64){
       // let short: Short = interval.short;
        (interval.short.short_fee_percent, interval.short.short_interval,
        interval.short_long.short_long_fee_percent, interval.short_long.short_long_interval,
        interval.long.long_fee_percent, interval.long.long_interval,
        interval.long_hold.long_hold_fee_percent, interval.long_hold.long_hold_interval,
        interval.hold.hold_fee_percent, interval.hold.hold_interval,
        interval.hold_tight.hold_tight_fee_percent, interval.hold_tight.hold_tight_interval)
    }

    #[test_only]
    public fun init_for_testing(otw: PROTOCOL, ctx: &mut TxContext) {
        init(otw, ctx);
    }

    #[test_only]
    public fun create_interval(ctx: &mut TxContext) {
                let short = Short {
            short_fee_percent: 20,
            short_interval: 86400000,
        };
        let short_long = ShortLong {
            short_long_fee_percent: 16,
            short_long_interval: 259200000,
        };
        let long = Long {
            long_fee_percent: 12,
            long_interval: 432000000,
        };
        let long_hold = LongHold {
            long_hold_fee_percent: 8,
            long_hold_interval: 864000000,
        };
        let hold = Hold {
            hold_fee_percent: 4,
            hold_interval: 2592000000,
        };
        let hold_tight = HoldTight {
            hold_tight_fee_percent: 1,
            hold_tight_interval: 18446744073709551615,
        };
        let interval = Interval {
            id: object::new(ctx),
            short: short,
            short_long: short_long,
            long: long,
            long_hold: long_hold,
            hold: hold,
            hold_tight: hold_tight
        };
        transfer::share_object(interval);
    }

}