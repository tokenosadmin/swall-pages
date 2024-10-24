#[test_only]
#[allow(unused_use)]
module swall::channel_test {
    use sui::test_scenario as ts;
    use sui::test_utils;
    use swall::channel::{Self, Channel, ChannelPool, CHANNEL, Param, LicenseMetadata, License};
    use sui::sui::SUI;
    use sui::object_table;
    use sui::clock::{Self, Clock};
    use swall::subject::{Self, Interval};
    use sui::coin;
    use std::debug;

    const ADMIN: address = @0xAD;
    const ALICE: address = @0xA;
    const BOB: address = @0xB;
    const PROTOCOL: address = @0xC;

    const MINIMUM_FUND: u64 = 5000000000;

    #[test]
    fun test_create() { 
        let mut ts = ts::begin(ADMIN);
        {
            ts::next_tx(&mut ts, ADMIN);
            channel::init_for_testing(
                test_utils::create_one_time_witness<CHANNEL>(), 
                ts::ctx(&mut ts)
            );
            subject::create_interval(ts::ctx(&mut ts));
        };
        {
            ts::next_tx(&mut ts, ALICE);
            let coin = coin::mint_for_testing<SUI>(MINIMUM_FUND, ts::ctx(&mut ts));
            let clock: Clock = clock::create_for_testing(ts::ctx(&mut ts));
            channel::create_channel(
                b"alice",
                b"bio",
                b"avatar",
                PROTOCOL,
                coin,
                &clock,
                ts::ctx(&mut ts)
            );
            clock::destroy_for_testing(clock);
            //coin::burn_for_testing(coin);
        };
        {
            ts::next_tx(&mut ts, ALICE);
            assert!(ts::has_most_recent_for_sender<Channel>(&ts), 1);
            assert!(ts::has_most_recent_shared<ChannelPool>(), 1);
            assert!(ts::has_most_recent_for_sender<License>(&ts), 1);
            
        };
        {
            ts::next_tx(&mut ts, ALICE);
            let coin = coin::mint_for_testing<SUI>(MINIMUM_FUND, ts::ctx(&mut ts));
            let clock: Clock = clock::create_for_testing(ts::ctx(&mut ts));
            channel::create_channel(
                b"alice",
                b"bio",
                b"avatar",
                PROTOCOL,
                coin,
                &clock,
                ts::ctx(&mut ts)
            );
            clock::destroy_for_testing(clock);
            //coin::burn_for_testing(coin);
        };
        {
            ts::next_tx(&mut ts, BOB);
            let mut channel_pool: ChannelPool = ts::take_shared(&ts);
            let clock: Clock = clock::create_for_testing(ts::ctx(&mut ts));
            let coin = coin::mint_for_testing<SUI>(MINIMUM_FUND, ts::ctx(&mut ts));
            channel::buy_license(PROTOCOL,
                coin, &mut channel_pool, &clock, ts::ctx(&mut ts));
            ts::return_shared<ChannelPool>(channel_pool);
            clock::destroy_for_testing(clock);
            //coin::burn_for_testing(coin);
        };
        {
            ts::next_tx(&mut ts, BOB);
            assert!(ts::has_most_recent_for_sender<License>(&ts), 1);
        };
        {
            ts::next_tx(&mut ts, ALICE);
            let mut channel_pool: ChannelPool = ts::take_shared(&ts);
            let interval: Interval = ts::take_shared(&ts);
            let clock: Clock = clock::create_for_testing(ts::ctx(&mut ts));
            channel::sell_license(
                PROTOCOL, 
            &mut channel_pool, &clock, 
            &interval, ts::ctx(&mut ts));
            ts::return_shared<ChannelPool>(channel_pool);
            ts::return_shared<Interval>(interval);
            clock::destroy_for_testing(clock);
        };
        ts::end(ts);
    }
}