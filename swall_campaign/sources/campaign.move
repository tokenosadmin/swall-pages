module swall_campaign::campaign {

    use sui::sui::SUI;
    use sui::coin::{Self, Coin};
    use sui::object_table::{Self, ObjectTable};
    use sui::balance::{Self, Balance};
    use std::string::{Self, String};
    use sui::clock::{Self, Clock};
    use swall_campaign::campaign_oracle::{Self, CampaignOracle};
    use swall_campaign::campaign_secret::{Self, CampaignSecret};
    use swall_campaign::protocol::{Self, CampaignProtocolFee};
    use std::debug;
    use sui::event;
    use sui::package;
    use std::hash;
    use sui::tx_context::{sender};

    const SUI_MIST: u64 = 1_000_000_000;
    const INSUFFICIENT_FUND: u64 = 1;
    const REFERRAL_EXISTS: u64 = 2;
    const CLAIM_EXISTS: u64 = 3;
    const CAMPAIGN_ENDED: u64 = 4;
    const CAMPAIGN_FULLY_CLAIMED: u64 = 5;
    const INVALID_SECRET_CODE: u64 = 6;
    const INVALID_END_DATE: u64 = 7;
    const INVALID_LOCKED_CLAIMER: u64 = 8;
    const REFERRAL_NOT_FOUND: u64 = 9;

    public struct CampaignAdminCap has key {
        id: UID,
        admin: address,
    }

    public struct Campaign has key {
        id: UID,
        owner: address,
        campaign_post_id: ID,
        budget: Balance<SUI>,
        claimed_budget: u64,
        no_of_target_referees: u64,
        no_of_claimed_referees: u64,
        no_of_referrals: u64,
        referrals: ObjectTable<address, ReferralMetadata>,
        claimers: ObjectTable<address, ClaimMetadata>,
        no_of_locked_claimers: u64,
        locked_claimers: ObjectTable<address, LockedClaim>,
        campaign_end_date: u64,
        campaign_start_date: u64,
        campaign_owner_reward_percentage: u64,
        campaign_referral_reward_percentage: u64,
        campaign_referee_reward_percentage: u64,
    }

    public struct CampaignPost has key {
        id: UID,
        campaign_name: String,
        post_id: String,
        channel_id: String,
        ad_banner: String,
        cta_header: String,
        cta_description: String,
        cta_action: String,
        destination_url: String,
        refund_wallet: address,
    }

    public struct CampaignCreated has copy, drop {
        campaign_post_id: ID,
        timestamp_ms: u64,
        campaign_id: ID,
        budget_sui: u64,
        campaign_end_date: u64,
        campaign_start_date: u64,
        owner: address
    }

    public struct CampaignToppedUp has copy, drop {
        campaign_id: ID,
        timestamp_ms: u64,
        top_up_amount: u64
    }

    public struct Referral has key, store {
        id: UID,
        campaign_id: ID,
        referrer: address,
        link: String,
        timestamp_ms: u64
    }

    public struct ReferralMetadata has key, store {
        id: UID,
        referral_id: ID,
        campaign_id: ID,
        referrer: address,
        link: String,
        timestamp_ms: u64
    }

    public struct ReferralCreated has copy, drop {
        referral_id: ID,
        campaign_id: ID,
        referrer: address,
        link: String,
        timestamp_ms: u64
    }

    public struct Claim has key, store {
        id: UID,
        campaign_id: ID,
        referee_address: address,
        referee_amount: u64,
        referral_address: address,
        referral_amount: u64,
        campaign_owner_address: address,
        campaign_owner_amount: u64,
        total_amount: u64,
        timestamp_ms: u64
    }  

    public struct ClaimMetadata has key, store {
        id: UID,
        claim_id: ID,
        campaign_id: ID,
        claimer_address: address,
        timestamp_ms: u64
    }

    public struct LockedClaim has key, store {
        id: UID,
        campaign_id: ID,
        campaign_owner: address,
        campaign_owner_reward: u64,
        referral: address,
        referral_reward: u64,
        claimer: address,
        claimer_reward: u64,
        total_amount: u64,
        timestamp_ms: u64
    }

    public struct ClaimCreated has copy, drop {
        claim_id: ID,
        campaign_id: ID,
        campaign_owner_address: address,
        campaign_owner_amount: u64,
        referee_address: address,
        referee_amount: u64,
        referral_address: address,
        referral_amount: u64,
        total_amount: u64,
        campaign_end_date: u64,
        timestamp_ms: u64
    }

    public struct LockedClaimCreated has copy, drop {
        locked_claim_id: ID,
        campaign_id: ID,
        campaign_owner: address,
        campaign_owner_reward: u64,
        referral: address,
        referral_reward: u64,
        claimer: address,
        claimer_reward: u64,
        timestamp_ms: u64
    }

    public struct ClaimUnlocked has copy, drop {
        locked_claim_id: ID,
        claim_id: ID,
        campaign_id: ID,
        claimer: address,
        sender: address,
        amount_claimed: u64,
        timestamp_ms: u64
    }

    public struct ClaimWithdrawn has copy, drop {
        claim_id: ID,
        campaign_id: ID,
        claimer: address,
        sender: address,
        amount_claimed: u64,
        timestamp_ms: u64
    }

    // public struct CampaignProtocolFee has key, store {
    //     id: UID,
    //     protocol_fee_percent: u64,
    //     protocol_fee_wallet: address,
    // }

    public struct CAMPAIGN has drop {}

        fun init(otw: CAMPAIGN, ctx: &mut TxContext) {
        // Claim the `Publisher` for the package!
        let publisher = package::claim(otw, ctx);
        transfer::public_transfer(publisher, sender(ctx));
        let campaign_admin_cap = CampaignAdminCap {
            id: object::new(ctx),
            admin: sender(ctx),
        };
        transfer::transfer(campaign_admin_cap, sender(ctx));
    }


    public entry fun create_campaign ( 
        name: vector<u8>,
        post_id: vector<u8>,
        channel_id: vector<u8>,
        ad_banner: vector<u8>,
        cta_header: vector<u8>,
        cta_description: vector<u8>,
        cta_action: vector<u8>,
        destination_url: vector<u8>,
        refund_wallet: address,
        payment: Coin<SUI>,
        campaign_owner_reward_percentage: u64,
        campaign_referral_reward_percentage: u64,
        campaign_end_date: u64,
        campaign_start_date: u64,
        no_of_target_referees: u64,
        campaign_protocol_fee: &CampaignProtocolFee,
        budget: u64,
        campaign_oracle: &CampaignOracle,
        link: vector<u8>,
        clock: &Clock,
        ctx: &mut TxContext
    ) {

        let id = object::new(ctx);
        let inner_id = object::uid_to_inner(&id);
        let campaign_id = object::new(ctx);
        let inner_campaign_id = object::uid_to_inner(&campaign_id);
        
        //debug::print(&budget);
       // debug::print(&coin::value(&payment));
        let _price_with_mist = campaign_oracle::get_price(campaign_oracle);
        let budget_sui = budget * SUI_MIST / _price_with_mist;
        assert!(coin::value(&payment) >= budget_sui, INSUFFICIENT_FUND);
        
        let campaign_protocol_fee_amount = coin::value(&payment) * protocol::get_campaign_protocol_fee_percent(campaign_protocol_fee) / 100;
        let mut payment_mut = payment;
        let campaign_protocol_fee_wallet = protocol::get_campaign_protocol_fee_wallet(campaign_protocol_fee);
        let campaign_protocol_fee_coin = coin::split(&mut payment_mut, campaign_protocol_fee_amount, ctx);
        let budget_sui = coin::into_balance(payment_mut);
        let budget_sui_value = balance::value(&budget_sui);
        debug::print(&budget_sui_value);
        transfer::public_transfer(campaign_protocol_fee_coin, campaign_protocol_fee_wallet);

        let campaign_post = CampaignPost {
            id: id,
            campaign_name: string::utf8(name),
            post_id: string::utf8(post_id),
            channel_id: string::utf8(channel_id),
            ad_banner: string::utf8(ad_banner),
            cta_header: string::utf8(cta_header),
            cta_description: string::utf8(cta_description),
            cta_action: string::utf8(cta_action),
            destination_url: string::utf8(destination_url),
            refund_wallet: refund_wallet,
        };

        let mut campaign = Campaign {
            id: campaign_id,
            owner: sender(ctx),
            campaign_post_id: inner_id,
            budget: budget_sui,
            claimed_budget: 0,
            no_of_target_referees: no_of_target_referees,
            no_of_claimed_referees: 0,
            no_of_referrals: 0,
            referrals: object_table::new(ctx),
            claimers: object_table::new(ctx),
            no_of_locked_claimers: 0,
            locked_claimers: object_table::new(ctx),
            campaign_end_date: campaign_end_date,
            campaign_start_date: campaign_start_date,
            campaign_owner_reward_percentage: campaign_owner_reward_percentage,
            campaign_referral_reward_percentage: campaign_referral_reward_percentage,
            campaign_referee_reward_percentage: 100 - campaign_owner_reward_percentage - campaign_referral_reward_percentage,
        };

        event::emit(CampaignCreated {
            campaign_id: inner_campaign_id,
            timestamp_ms: clock::timestamp_ms(clock),
            campaign_post_id: inner_id,
            budget_sui: budget_sui_value,
            campaign_end_date: campaign_end_date,
            campaign_start_date: campaign_start_date,
            owner: sender(ctx),
        });
        let referral_id = object::new(ctx);
        let inner_referral_id = object::uid_to_inner(&referral_id);
        let referral = Referral {
            id: referral_id,
            campaign_id: object::uid_to_inner(&campaign.id),
            referrer: sender(ctx),
            link: string::utf8(link),
            timestamp_ms: clock::timestamp_ms(clock),
        };
        let referral_metadata = ReferralMetadata {
            id: object::new(ctx),
            referral_id: inner_referral_id,
            campaign_id: object::uid_to_inner(&campaign.id),
            referrer: sender(ctx),
            link: string::utf8(link),
            timestamp_ms: clock::timestamp_ms(clock),
        };
        event::emit(ReferralCreated {
            referral_id: inner_referral_id,
            campaign_id: object::uid_to_inner(&campaign.id),
            referrer: sender(ctx),
            link: string::utf8(link),
            timestamp_ms: clock::timestamp_ms(clock),
        });
        transfer::public_transfer(referral, sender(ctx));
        object_table::add(&mut campaign.referrals, sender(ctx), referral_metadata);
        campaign.no_of_referrals = campaign.no_of_referrals + 1;

        transfer::transfer(campaign_post, sender(ctx));
        transfer::share_object(campaign);
    }

    public entry fun add_referral(
        campaign: &mut Campaign,
        clock: &Clock,
        link: vector<u8>,
        ctx: &mut TxContext
    ) {
        let referralExists = object_table::contains(&campaign.referrals, sender(ctx));
        assert!(!referralExists, REFERRAL_EXISTS);
        let referral_id = object::new(ctx);
        let inner_referral_id = object::uid_to_inner(&referral_id);
        let referral = Referral {
            id: referral_id,
            campaign_id: object::uid_to_inner(&campaign.id),
            referrer: sender(ctx),
            link: string::utf8(link),
            timestamp_ms: clock::timestamp_ms(clock),
        };
        let referral_metadata = ReferralMetadata {
            id: object::new(ctx),
            referral_id: inner_referral_id,
            campaign_id: object::uid_to_inner(&campaign.id),
            referrer: sender(ctx),
            link: string::utf8(link),
            timestamp_ms: clock::timestamp_ms(clock),
        };
        event::emit(ReferralCreated {
            referral_id: inner_referral_id,
            campaign_id: object::uid_to_inner(&campaign.id),
            referrer: sender(ctx),
            link: string::utf8(link),
            timestamp_ms: clock::timestamp_ms(clock),
        });
        transfer::public_transfer(referral, sender(ctx));
        object_table::add(&mut campaign.referrals, sender(ctx), referral_metadata);
        campaign.no_of_referrals = campaign.no_of_referrals + 1;
    }

    public entry fun claim(
        secret_code: vector<u8>,
        referral: address,
        campaign: &mut Campaign,
        campaign_secret: &CampaignSecret,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        // check if secret code is valid
        let secret_code_hash = hash::sha2_256(secret_code);
        assert!(secret_code_hash == campaign_secret::get_secret_code(campaign_secret), INVALID_SECRET_CODE);
        // check if claimer has not claimed yet
        let claimExists = object_table::contains(&campaign.claimers, sender(ctx));
        assert!(!claimExists, CLAIM_EXISTS);
        // check if campaign is active
        let campaign_end_date = campaign.campaign_end_date;
        let current_time = clock::timestamp_ms(clock);
        
        assert!(current_time <= campaign_end_date, CAMPAIGN_ENDED);
        // check if campaign has enough budget
        let budget_balance_value = balance::value(&campaign.budget);
        assert!(budget_balance_value > campaign.claimed_budget, CAMPAIGN_FULLY_CLAIMED);

        let referral_exists = object_table::contains(&campaign.referrals, referral);
        assert!(referral_exists, REFERRAL_NOT_FOUND);

        let budget_balance_value = balance::value(&campaign.budget);
        let value_per_claimer = budget_balance_value / campaign.no_of_target_referees;
        debug::print(&value_per_claimer);
        let campaign_owner_reward_percentage = campaign.campaign_owner_reward_percentage;
        let campaign_referral_reward_percentage = campaign.campaign_referral_reward_percentage;

        let value_claimed_campaign_owner = value_per_claimer * campaign_owner_reward_percentage / 100;
        let value_claimed_campaign_referral = value_per_claimer * campaign_referral_reward_percentage / 100;
        let value_claimed_campaign_referee = value_per_claimer * (100 - campaign_owner_reward_percentage - campaign_referral_reward_percentage) / 100;

        // let mut campaign_budget_coin = coin::from_balance(campaign.budget, ctx);
        
        //let campaign_budget_value = balance::value(&campaign.budget);
        let balance_claimed_campaign_owner = balance::split(&mut campaign.budget, value_claimed_campaign_owner);
        //debug::print(&balance_claimed_campaign_owner);
        let amount_claimed_campaign_owner = coin::from_balance(balance_claimed_campaign_owner, ctx);
        let balance_claimed_campaign_referral = balance::split(&mut campaign.budget, value_claimed_campaign_referral);
        //debug::print(&balance_claimed_campaign_referral);
        let amount_claimed_campaign_referral = coin::from_balance(balance_claimed_campaign_referral, ctx);
        let balance_claimed_campaign_referee = balance::split(&mut campaign.budget, value_claimed_campaign_referee);
       // debug::print(&balance_claimed_campaign_referee);
        let amount_claimed_campaign_referee = coin::from_balance(balance_claimed_campaign_referee, ctx);

        // update claimed budget
        campaign.claimed_budget = campaign.claimed_budget + value_claimed_campaign_owner + value_claimed_campaign_referral + value_claimed_campaign_referee;
        
        transfer::public_transfer(amount_claimed_campaign_owner, campaign.owner);
        transfer::public_transfer(amount_claimed_campaign_referral, referral);
        transfer::public_transfer(amount_claimed_campaign_referee, sender(ctx));

        let claim = Claim {
            id: object::new(ctx),
            campaign_id: object::uid_to_inner(&campaign.id),
            campaign_owner_address: campaign.owner,
            campaign_owner_amount: value_claimed_campaign_owner,
            referee_address: sender(ctx),
            referee_amount: value_claimed_campaign_referee,
            referral_address: referral,
            referral_amount: value_claimed_campaign_referral,
            total_amount: value_per_claimer,
            timestamp_ms: clock::timestamp_ms(clock),
        };
        let claim_metadata = ClaimMetadata {
            id: object::new(ctx),
            claim_id: object::uid_to_inner(&claim.id),
            campaign_id: object::uid_to_inner(&campaign.id),
            claimer_address: sender(ctx),
            timestamp_ms: clock::timestamp_ms(clock),
        };
        event::emit(ClaimCreated {
            claim_id: object::uid_to_inner(&claim.id),
            campaign_id: object::uid_to_inner(&campaign.id),
            campaign_owner_address: campaign.owner,
            campaign_owner_amount: value_claimed_campaign_owner,
            referee_address: sender(ctx),
            referee_amount: value_claimed_campaign_referee,
            referral_address: referral,
            referral_amount: value_claimed_campaign_referral,
            total_amount: value_per_claimer,
            campaign_end_date: campaign.campaign_end_date,
            timestamp_ms: clock::timestamp_ms(clock),
        });
        transfer::public_transfer(claim, sender(ctx));
        object_table::add(&mut campaign.claimers, sender(ctx), claim_metadata);
        campaign.no_of_claimed_referees = campaign.no_of_claimed_referees + 1;
    }

    public entry fun claim_locked(
        secret_code: vector<u8>,
        referral: address,
        campaign: &mut Campaign,
        campaign_secret: &CampaignSecret,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        // check if secret code is valid
        let secret_code_hash = hash::sha2_256(secret_code);
        assert!(secret_code_hash == campaign_secret::get_secret_code(campaign_secret), INVALID_SECRET_CODE);
        // check if claimer has not claimed yet
        let claimExists = object_table::contains(&campaign.claimers, sender(ctx));
        assert!(!claimExists, CLAIM_EXISTS);
        // check if campaign is active
        let campaign_end_date = campaign.campaign_end_date;
        let current_time = clock::timestamp_ms(clock);
        assert!(current_time <= campaign_end_date, CAMPAIGN_ENDED);
        // check if campaign has enough budget
        assert!(campaign.no_of_target_referees > campaign.no_of_claimed_referees, CAMPAIGN_FULLY_CLAIMED);
        let budget_balance_value = balance::value(&campaign.budget);
        let value_per_claimer = budget_balance_value / campaign.no_of_target_referees;
        let campaign_owner_reward_percentage = campaign.campaign_owner_reward_percentage;
        let campaign_referral_reward_percentage = campaign.campaign_referral_reward_percentage;
        let campaign_referee_reward_percentage = campaign.campaign_referee_reward_percentage;

        let value_claimed_campaign_owner = value_per_claimer * campaign_owner_reward_percentage / 100;
        let value_claimed_campaign_referral = value_per_claimer * campaign_referral_reward_percentage / 100;
        let value_claimed_campaign_referee = value_per_claimer * campaign_referee_reward_percentage / 100;

        // increate locked claimers
        let locked_claim = LockedClaim {
            id: object::new(ctx),
           // claim_id: object::uid_to_inner(&claim.id),
            campaign_id: object::uid_to_inner(&campaign.id),
            campaign_owner: campaign.owner,
            campaign_owner_reward: value_claimed_campaign_owner,
            referral: referral,
            referral_reward: value_claimed_campaign_referral,
            claimer: sender(ctx),
            claimer_reward: value_claimed_campaign_referee,
            total_amount: value_per_claimer,
            timestamp_ms: clock::timestamp_ms(clock),
        };
        event::emit(LockedClaimCreated {
            locked_claim_id: object::uid_to_inner(&locked_claim.id),
            campaign_id: object::uid_to_inner(&campaign.id),
            campaign_owner: campaign.owner,
            campaign_owner_reward: value_claimed_campaign_owner,
            referral: referral,
            referral_reward: value_claimed_campaign_referral,
            claimer: sender(ctx),
            claimer_reward: value_claimed_campaign_referee,
            timestamp_ms: clock::timestamp_ms(clock),
        });
        object_table::add(&mut campaign.locked_claimers, sender(ctx), locked_claim);
        campaign.no_of_locked_claimers = campaign.no_of_locked_claimers + 1;

    }

    public entry fun top_up_campaign(
        campaign: &mut Campaign,
        top_up_amount: Coin<SUI>,
        campaign_protocol_fee: &CampaignProtocolFee,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        let campaign_protocol_fee_amount = coin::value(&top_up_amount) * protocol::get_campaign_protocol_fee_percent(campaign_protocol_fee) / 100;
        event::emit(CampaignToppedUp {
            campaign_id: object::uid_to_inner(&campaign.id),
            timestamp_ms: clock::timestamp_ms(clock),
            top_up_amount: coin::value(&top_up_amount),
        });
        let mut top_up_amount_mut = top_up_amount;
        let campaign_protocol_fee_wallet = protocol::get_campaign_protocol_fee_wallet(campaign_protocol_fee);
        let campaign_protocol_fee_coin = coin::split(&mut top_up_amount_mut, campaign_protocol_fee_amount, ctx);
        let budget = coin::into_balance(top_up_amount_mut);
        transfer::public_transfer(campaign_protocol_fee_coin, campaign_protocol_fee_wallet);
        balance::join(&mut campaign.budget, budget);
    }

    public entry fun extend_campaign(
        campaign: &mut Campaign,
        new_end_date: u64,
    ) {
        assert!(new_end_date > campaign.campaign_end_date, INVALID_END_DATE);
        campaign.campaign_end_date = new_end_date;  
    }

    public entry fun unlock_claim_by_admin(
        _: &CampaignAdminCap,
        campaign: &mut Campaign,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        // make sure locked claimer is sender
        assert!(object_table::contains(&campaign.locked_claimers, sender(ctx)), INVALID_LOCKED_CLAIMER);
        // get locked claim
        let locked_claim = object_table::borrow(&campaign.locked_claimers, sender(ctx));
        
        let claim = Claim {
            id: object::new(ctx),
            campaign_id: object::uid_to_inner(&campaign.id),
            campaign_owner_address: campaign.owner,
            campaign_owner_amount: locked_claim.campaign_owner_reward,
            referee_address: locked_claim.claimer,
            referee_amount: locked_claim.claimer_reward,
            referral_address: locked_claim.referral,
            referral_amount: locked_claim.referral_reward,
            total_amount: locked_claim.total_amount,
            timestamp_ms: clock::timestamp_ms(clock),
        };
        // split campaign owner reward from budget
        let campaign_owner_reward = balance::split(&mut campaign.budget, locked_claim.campaign_owner_reward);
        let campaign_owner_reward_coin = coin::from_balance(campaign_owner_reward, ctx);
        // transfer campaign owner reward to campaign owner
        transfer::public_transfer(campaign_owner_reward_coin, campaign.owner);

        // split referral reward from budget
        let referral_reward = balance::split(&mut campaign.budget, locked_claim.referral_reward);
        let referral_reward_coin = coin::from_balance(referral_reward, ctx);
        // transfer referral reward to referral
        transfer::public_transfer(referral_reward_coin, locked_claim.referral);

        // split claimer reward from budget
        let claimer_reward = balance::split(&mut campaign.budget, locked_claim.claimer_reward);
        let claimer_reward_coin = coin::from_balance(claimer_reward, ctx);
        // transfer claimer reward to claimer
        transfer::public_transfer(claimer_reward_coin, locked_claim.claimer);

        // unlock claim
        let locked_claim = object_table::remove(&mut campaign.locked_claimers, sender(ctx));
        event::emit(ClaimUnlocked {
            locked_claim_id: object::uid_to_inner(&locked_claim.id),
            claim_id: object::uid_to_inner(&claim.id),
            campaign_id: object::uid_to_inner(&campaign.id),
            claimer: locked_claim.claimer,
            sender: sender(ctx),
            amount_claimed: locked_claim.claimer_reward,
            timestamp_ms: clock::timestamp_ms(clock),
        });
        let LockedClaim {
            id,
            campaign_id: _,
            campaign_owner: _,
            campaign_owner_reward: _,
            referral: _,
            referral_reward: _,
            claimer: _,
            claimer_reward: _,
            timestamp_ms: _,
            total_amount: _,
        } = locked_claim;
        // Delete the object's UID to fully clean up
        object::delete(id);

        let claim_metadata = ClaimMetadata {
            id: object::new(ctx),
            claim_id: object::uid_to_inner(&claim.id),
            campaign_id: object::uid_to_inner(&campaign.id),
            claimer_address: sender(ctx),
            timestamp_ms: clock::timestamp_ms(clock),
        };
        transfer::public_transfer(claim, sender(ctx));
        object_table::add(&mut campaign.claimers, sender(ctx), claim_metadata);
        campaign.no_of_claimed_referees = campaign.no_of_claimed_referees + 1;
    }


    public entry fun withdraw_claim_by_admin(
        _: &CampaignAdminCap,
        campaign: &mut Campaign,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        // make sure locked claimer is sender
        assert!(object_table::contains(&campaign.locked_claimers, sender(ctx)), INVALID_LOCKED_CLAIMER);
        // unlock claim
        let locked_claim = object_table::remove(&mut campaign.locked_claimers, sender(ctx));
        event::emit(ClaimWithdrawn {
            claim_id: object::uid_to_inner(&locked_claim.id),
            campaign_id: object::uid_to_inner(&campaign.id),
            claimer: locked_claim.claimer,
            sender: sender(ctx),
            amount_claimed: locked_claim.claimer_reward,
            timestamp_ms: clock::timestamp_ms(clock),
        });
        let LockedClaim {
            id,
            campaign_id: _,
            campaign_owner: _,
            campaign_owner_reward: _,
            referral: _,
            referral_reward: _,
            claimer: _,
            claimer_reward: _,
            timestamp_ms: _,
            total_amount: _,
        } = locked_claim;
        // Delete the object's UID to fully clean up
        object::delete(id);
    }

    public entry fun withdraw_claim_by_owner(
        _: &Campaign,
        campaign: &mut Campaign,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        // make sure locked claimer is sender
        assert!(object_table::contains(&campaign.locked_claimers, sender(ctx)), INVALID_LOCKED_CLAIMER);
        // unlock claim
        let locked_claim = object_table::remove(&mut campaign.locked_claimers, sender(ctx));
        event::emit(ClaimWithdrawn {
            claim_id: object::uid_to_inner(&locked_claim.id),
            campaign_id: object::uid_to_inner(&campaign.id),
            claimer: locked_claim.claimer,
            sender: sender(ctx),
            amount_claimed: locked_claim.claimer_reward,
            timestamp_ms: clock::timestamp_ms(clock),
        });
        let LockedClaim {
            id,
            campaign_id: _,
            campaign_owner: _,
            campaign_owner_reward: _,
            referral: _,
            referral_reward: _,
            claimer: _,
            claimer_reward: _,
            timestamp_ms: _,
            total_amount: _,
        } = locked_claim;
        // Delete the object's UID to fully clean up
        object::delete(id);
    }

     #[test_only]
    public fun init_for_testing(otw: CAMPAIGN, ctx: &mut TxContext) {
        init(otw, ctx);
    }
}

