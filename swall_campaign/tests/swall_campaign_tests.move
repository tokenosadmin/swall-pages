/*
#[test_only]
module swall_campaign::swall_campaign_tests;
// uncomment this line to import the module
// use swall_campaign::swall_campaign;

const ENotImplemented: u64 = 0;
*/
#[test_only]
#[allow(unused_use)]
module swall_campaign::swall_campaign_tests {
    use sui::test_scenario as ts;
    use sui::test_utils;
    use swall_campaign::campaign::{Self, Campaign, CAMPAIGN};
    use sui::sui::SUI;
    use sui::object_table;
    use sui::clock::{Self, Clock};
    use swall_campaign::protocol::{Self, CampaignProtocolFee};
    use swall_campaign::campaign_oracle::{Self, CampaignOracle};
    use swall_campaign::campaign_secret::{Self, CampaignSecret};
    use sui::coin;
    use std::debug;

    const ADMIN: address = @0xAD;
    const BOB: address = @0xB;

    const MINIMUM_FUND: u64 = 2000000000;

    #[test]
    fun test_create() { 
        let mut ts = ts::begin(ADMIN);
        {
            ts::next_tx(&mut ts, ADMIN);
            campaign::init_for_testing(
                test_utils::create_one_time_witness<CAMPAIGN>(), 
                ts::ctx(&mut ts)
            );
            campaign_oracle::fetch_campaign_oracle(ts::ctx(&mut ts));
            protocol::create_campaign_protocol_fee(ts::ctx(&mut ts));
            campaign_secret::create_campaign_secret(ts::ctx(&mut ts));
        };
        {
            ts::next_tx(&mut ts, ADMIN);
            let coin = coin::mint_for_testing<SUI>(MINIMUM_FUND, ts::ctx(&mut ts));
            let clock: Clock = clock::create_for_testing(ts::ctx(&mut ts));
            let campaign_oracle: CampaignOracle = ts::take_shared(&ts);
            let campaign_protocol_fee: CampaignProtocolFee = ts::take_shared(&ts);
            let campaign_secret: CampaignSecret = ts::take_shared(&ts);
            campaign::create_campaign(
                b"test",
                b"test",
                b"test",
                b"test",
                b"test",
                b"test",
                b"test",
                b"test",
                ADMIN,
                coin,
                50,
                50,
                0,
                0,
                1,
                &campaign_protocol_fee,
                1,
                &campaign_oracle,
                b"link",
                &clock,
                ts::ctx(&mut ts)
            );
            clock::destroy_for_testing(clock);
            ts::return_shared<CampaignOracle>(campaign_oracle);
            ts::return_shared<CampaignProtocolFee>(campaign_protocol_fee);
            ts::return_shared<CampaignSecret>(campaign_secret);
            //coin::burn_for_testing(coin);
        };
        {
            ts::next_tx(&mut ts, BOB);
            assert!(ts::has_most_recent_shared<Campaign>(), 1);
        };
        {
            ts::next_tx(&mut ts, ADMIN);
            let coin = coin::mint_for_testing<SUI>(MINIMUM_FUND, ts::ctx(&mut ts));
            let clock: Clock = clock::create_for_testing(ts::ctx(&mut ts));
            let campaign_oracle: CampaignOracle = ts::take_shared(&ts);
            let campaign_protocol_fee: CampaignProtocolFee = ts::take_shared(&ts);
            let campaign_secret: CampaignSecret = ts::take_shared(&ts);
            campaign::create_campaign(
                b"test",
                b"test",
                b"test",
                b"test",
                b"test",
                b"test",
                b"test",
                b"test",
                ADMIN,
                coin,
                50,
                50,
                0,
                0,
                1,
                &campaign_protocol_fee,
                1,
                &campaign_oracle,
                b"link",
                &clock,
                ts::ctx(&mut ts)
            );
            clock::destroy_for_testing(clock);
            ts::return_shared<CampaignOracle>(campaign_oracle);
            ts::return_shared<CampaignProtocolFee>(campaign_protocol_fee);
            ts::return_shared<CampaignSecret>(campaign_secret);
            //coin::burn_for_testing(coin);
        };
        {
            ts::next_tx(&mut ts, ADMIN);
            let mut campaign: Campaign = ts::take_shared(&ts);
            let campaign_secret: CampaignSecret = ts::take_shared(&ts);
            let clock: Clock = clock::create_for_testing(ts::ctx(&mut ts));
            campaign::claim(b"test", ADMIN, &mut campaign, &campaign_secret, &clock, ts::ctx(&mut ts));
            ts::return_shared<Campaign>(campaign);
            ts::return_shared<CampaignSecret>(campaign_secret);
            clock::destroy_for_testing(clock);
        };
        
        ts::end(ts);
    }

}


// #[test, expected_failure(abort_code = ::swall_campaign::swall_campaign_tests::ENotImplemented)]
// fun test_swall_campaign_fail() {
//     abort ENotImplemented
// }

