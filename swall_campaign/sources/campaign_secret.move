module swall_campaign::campaign_secret {
    // use std::string::{Self, String};
    use std::hash;
    use sui::event;

    public struct CAMPAIGN_SECRET has drop {}

    public struct SecretCodeUpdated has drop, copy {
        secret_code: vector<u8>,
        timestamp: u64,
    }

    public struct CampaignSecretCap has key, store { id: UID }

    public struct CampaignSecret has key, store {
        id: UID,
        secret_code: vector<u8>,
        timestamp_ms: u64,
    }

    fun init(_campaign_secret: CAMPAIGN_SECRET, ctx: &mut TxContext) {
         // Claim ownership of the one-time witness and keep it
        // let publisher = package::claim(campaign_secret, ctx);
        // transfer::public_transfer(publisher, ctx.sender());

        let cap = CampaignSecretCap { id: object::new(ctx) }; // Create a new admin capability object
       // let hash_code = hash::sha2_256(b"test");
        transfer::share_object(CampaignSecret {
            id: object::new(ctx),
            secret_code: hash::sha2_256(b"test"),
            timestamp_ms: 0,
        });
        transfer::public_transfer(cap, ctx.sender()); // Transfer the admin capability to the sender.
    }

    public fun update_secret_code(
        _: &CampaignSecretCap,
        secret: &mut CampaignSecret,
        new_secret_code: vector<u8>,
        timestamp: u64
    ) {
        let hash_code = hash::sha2_256(new_secret_code);
        secret.secret_code = hash_code;
        secret.timestamp_ms = timestamp;
        event::emit(SecretCodeUpdated {
            secret_code: hash::sha2_256(new_secret_code),
            timestamp: timestamp,
        });
    }

    public fun get_secret_code(secret: &CampaignSecret): vector<u8> {
        secret.secret_code
    }
    public fun get_timestamp(secret: &CampaignSecret): u64 {
        secret.timestamp_ms
    }

    #[test_only]
    public fun create_campaign_secret(ctx: &mut TxContext) {
        let campaign_secret = CampaignSecret {
            id: object::new(ctx),
            secret_code: hash::sha2_256(b"test"),
            timestamp_ms: 0,
        };
        transfer::share_object(campaign_secret);
    }
}
