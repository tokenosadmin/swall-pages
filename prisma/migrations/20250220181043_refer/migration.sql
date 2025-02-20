-- CreateTable
CREATE TABLE "event" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "kind" INTEGER NOT NULL,
    "tags" JSONB NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" INTEGER NOT NULL,
    "sig" TEXT NOT NULL,
    "tagvalues" TEXT[],

    CONSTRAINT "event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auth_recovery" (
    "id" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "iss" TEXT NOT NULL,
    "aud" TEXT NOT NULL,
    "key_claim_name" TEXT NOT NULL,
    "key_claim_value" TEXT NOT NULL,
    "wallet" TEXT NOT NULL,
    "multisig_address" TEXT NOT NULL,
    "multisig_address_raw" TEXT NOT NULL,
    "create_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(3) NOT NULL,
    "email" TEXT NOT NULL,
    "avatar" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "auth_recovery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "passkey_users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "displayname" TEXT NOT NULL,
    "current_address" TEXT NOT NULL,
    "multisig_address" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "passkey_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "passkey_credentials" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "multisig_address" TEXT NOT NULL,
    "name" TEXT,
    "externalId" TEXT NOT NULL,
    "publicKey" BYTEA NOT NULL,
    "signCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "passkey_credentials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" TEXT NOT NULL,
    "digest" TEXT NOT NULL,
    "sender" TEXT NOT NULL,
    "checkpoint_sequence_no" TEXT NOT NULL,
    "total_gas_fee" TEXT NOT NULL,
    "raw_json" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transaction_balances" (
    "id" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "transaction_digest" TEXT NOT NULL,
    "amount" TEXT NOT NULL,
    "coin_type" TEXT NOT NULL,
    "owner" TEXT NOT NULL,
    "raw_json" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "transaction_balances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "profiles" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "current_address" TEXT NOT NULL,
    "multisig_address" TEXT NOT NULL,
    "country_code" TEXT NOT NULL,
    "full_name" TEXT,
    "user_name" TEXT,
    "email" TEXT,
    "website" TEXT,
    "bio" TEXT,
    "avatar" TEXT,
    "status" TEXT,
    "joined" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "channels" (
    "id" TEXT NOT NULL,
    "digest" TEXT NOT NULL,
    "owner" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "current_address" TEXT NOT NULL,
    "banner" TEXT,
    "channel_name" TEXT,
    "channel_description" TEXT,
    "website" TEXT,
    "social_links" TEXT,
    "channel_id" TEXT NOT NULL,
    "channel_pool_id" TEXT NOT NULL,
    "channel_fee_id" TEXT NOT NULL,
    "interval_id" TEXT NOT NULL,
    "channel_oracle_id" TEXT NOT NULL,
    "channel_oracle_cap_id" TEXT NOT NULL,
    "channel_package_id" TEXT NOT NULL,
    "payment_token_type" TEXT NOT NULL,
    "price_token_mist" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "channels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "posts" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "current_address" TEXT NOT NULL,
    "multisig_address" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "channel_event_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replies" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "current_address" TEXT NOT NULL,
    "multisig_address" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "channel_event_id" TEXT NOT NULL,
    "post_event_id" TEXT NOT NULL,
    "last_content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "replies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chats" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "current_address" TEXT NOT NULL,
    "multisig_address" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "channel_event_id" TEXT NOT NULL,
    "last_content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dms" (
    "id" TEXT NOT NULL,
    "from_pubkey" TEXT NOT NULL,
    "to_pubkey" TEXT NOT NULL,
    "from_current_address" TEXT NOT NULL,
    "from_multisig_address" TEXT NOT NULL,
    "to_multisig_address" TEXT NOT NULL,
    "last_content" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "members" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "current_address" TEXT NOT NULL,
    "multisig_address" TEXT NOT NULL,
    "channel_event_id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "licenses" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "digest" TEXT NOT NULL,
    "channel_digest" TEXT NOT NULL,
    "current_address" TEXT NOT NULL,
    "owner" TEXT NOT NULL,
    "channel_event_id" TEXT NOT NULL,
    "channel_owner" TEXT NOT NULL,
    "license_id" TEXT NOT NULL,
    "channel_pool_id" TEXT NOT NULL,
    "license_price_usd_token_mist" TEXT NOT NULL,
    "payment_token_type" TEXT NOT NULL,
    "channel_oracle_id" TEXT NOT NULL,
    "channel_package_id" TEXT NOT NULL,
    "interval_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "buy_protocol_fee" TEXT,
    "buy_subject_fee" TEXT,
    "sell_protocol_fee" TEXT,
    "sell_subject_fee" TEXT,
    "coefficient" TEXT NOT NULL,
    "timestamp_ms" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "licenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contacts" (
    "id" TEXT NOT NULL,
    "following_pubkey" TEXT NOT NULL,
    "follower_pubkey" TEXT NOT NULL,
    "following_multisig_address" TEXT NOT NULL,
    "follower_multisig_address" TEXT NOT NULL,
    "follower_current_address" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaigns" (
    "id" TEXT NOT NULL,
    "digest" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "current_address" TEXT NOT NULL,
    "owner" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "campaign_name" TEXT NOT NULL,
    "campaign_start_date" TIMESTAMP(3) NOT NULL,
    "campaign_end_date" TIMESTAMP(3) NOT NULL,
    "post_event_id" TEXT NOT NULL,
    "channel_event_id" TEXT NOT NULL,
    "ad_image" TEXT,
    "cta_header" TEXT,
    "cta_description" TEXT,
    "cta_button" TEXT,
    "destination_url" TEXT,
    "budget_usd" TEXT NOT NULL,
    "budget_token_mist_value" TEXT NOT NULL,
    "price_token_mist" TEXT NOT NULL,
    "token_mist_value_per_claim" TEXT NOT NULL,
    "payment_token_type" TEXT NOT NULL,
    "number_of_target_referees" INTEGER NOT NULL,
    "campaign_owner_reward_percentage" INTEGER NOT NULL,
    "campaign_referral_reward_percentage" INTEGER NOT NULL,
    "campaign_referee_reward_percentage" INTEGER NOT NULL,
    "campaign_post_id" TEXT NOT NULL,
    "campaign_id" TEXT NOT NULL,
    "campaign_package_id" TEXT NOT NULL,
    "campaign_oracle_id" TEXT NOT NULL,
    "campaign_oracle_cap_id" TEXT NOT NULL,
    "campaign_fee_id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'UNLISTED',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaign_referrals" (
    "id" TEXT NOT NULL,
    "digest" TEXT NOT NULL,
    "campaign_id" TEXT NOT NULL,
    "campaign_post_id" TEXT NOT NULL,
    "campaign_event_id" TEXT NOT NULL,
    "referrer_address" TEXT NOT NULL,
    "campaign_owner_address" TEXT NOT NULL,
    "campaign_owner_reward_percentage" INTEGER NOT NULL,
    "campaign_referral_reward_percentage" INTEGER NOT NULL,
    "campaign_referee_reward_percentage" INTEGER NOT NULL,
    "code" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "campaign_package_id" TEXT NOT NULL,
    "campaign_oracle_id" TEXT NOT NULL,
    "campaign_fee_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaign_referrals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaign_claims" (
    "id" TEXT NOT NULL,
    "digest" TEXT NOT NULL,
    "campaign_id" TEXT NOT NULL,
    "campaign_post_id" TEXT NOT NULL,
    "campaign_event_id" TEXT NOT NULL,
    "token_mist_value_per_claim" TEXT NOT NULL,
    "referee_address" TEXT NOT NULL,
    "referee_amount_token_mist_value" TEXT NOT NULL,
    "referral_address" TEXT NOT NULL,
    "referral_amount_token_mist_value" TEXT NOT NULL,
    "campaign_owner_address" TEXT NOT NULL,
    "campaign_owner_amount_token_mist_value" TEXT NOT NULL,
    "campaign_package_id" TEXT NOT NULL,
    "campaign_oracle_id" TEXT NOT NULL,
    "campaign_fee_id" TEXT NOT NULL,
    "price_token_mist" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaign_claims_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaign_follows" (
    "id" TEXT NOT NULL,
    "campaign_id" TEXT NOT NULL,
    "campaign_post_id" TEXT NOT NULL,
    "campaign_event_id" TEXT NOT NULL,
    "campaign_owner_address" TEXT NOT NULL,
    "follower_address" TEXT NOT NULL,
    "current_address" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaign_follows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaign_chats" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "current_address" TEXT NOT NULL,
    "multisig_address" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "campaign_event_id" TEXT NOT NULL,
    "last_content" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaign_chats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaign_topups" (
    "id" TEXT NOT NULL,
    "digest" TEXT NOT NULL,
    "campaign_id" TEXT NOT NULL,
    "campaign_event_id" TEXT NOT NULL,
    "campaign_oracle_id" TEXT NOT NULL,
    "campaign_package_id" TEXT NOT NULL,
    "topup_amount_usd" TEXT NOT NULL,
    "topup_amount_token_mist_value" TEXT NOT NULL,
    "token_mist_value_per_claim" TEXT NOT NULL,
    "no_of_target_referees" INTEGER NOT NULL,
    "price_token_mist" TEXT NOT NULL,
    "remaining_amount_token_mist_value" TEXT NOT NULL,
    "payment_token_type" TEXT NOT NULL,
    "sender_address" TEXT NOT NULL,
    "current_address" TEXT NOT NULL,
    "timestamp_ms" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "campaign_topups_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "coins" (
    "id" TEXT NOT NULL,
    "digest" TEXT NOT NULL,
    "type_name" TEXT NOT NULL,
    "creator" TEXT NOT NULL,
    "decimals" INTEGER NOT NULL,
    "symbol" TEXT NOT NULL,
    "name" TEXT,
    "description" TEXT,
    "icon_url" TEXT,
    "treasury_cap_id" TEXT NOT NULL,
    "coin_metadata_id" TEXT NOT NULL,
    "coins_package_id" TEXT NOT NULL,
    "pool_id" TEXT NOT NULL,
    "channel_oracle_id" TEXT NOT NULL,
    "channel_oracle_cap_id" TEXT NOT NULL,
    "channel_package_id" TEXT NOT NULL,
    "campaign_oracle_id" TEXT NOT NULL,
    "campaign_oracle_cap_id" TEXT NOT NULL,
    "campaign_package_id" TEXT NOT NULL,
    "usd_price_mist" TEXT NOT NULL,
    "balance" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "coins_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "auth_recovery_identifier_status_key" ON "auth_recovery"("identifier", "status");

-- CreateIndex
CREATE UNIQUE INDEX "passkey_users_username_status_key" ON "passkey_users"("username", "status");

-- CreateIndex
CREATE UNIQUE INDEX "passkey_credentials_externalId_key" ON "passkey_credentials"("externalId");

-- CreateIndex
CREATE UNIQUE INDEX "passkey_credentials_publicKey_key" ON "passkey_credentials"("publicKey");

-- CreateIndex
CREATE INDEX "passkey_credentials_externalId_idx" ON "passkey_credentials"("externalId");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_digest_key" ON "transactions"("digest");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_pubkey_key" ON "profiles"("pubkey");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_event_id_key" ON "profiles"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_current_address_key" ON "profiles"("current_address");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_multisig_address_key" ON "profiles"("multisig_address");

-- CreateIndex
CREATE UNIQUE INDEX "channels_digest_key" ON "channels"("digest");

-- CreateIndex
CREATE UNIQUE INDEX "channels_event_id_key" ON "channels"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "posts_event_id_key" ON "posts"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "replies_event_id_key" ON "replies"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "replies_post_event_id_status_multisig_address_key" ON "replies"("post_event_id", "status", "multisig_address");

-- CreateIndex
CREATE UNIQUE INDEX "chats_event_id_key" ON "chats"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "chats_channel_event_id_status_multisig_address_key" ON "chats"("channel_event_id", "status", "multisig_address");

-- CreateIndex
CREATE UNIQUE INDEX "dms_event_id_key" ON "dms"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "dms_from_multisig_address_to_multisig_address_status_key" ON "dms"("from_multisig_address", "to_multisig_address", "status");

-- CreateIndex
CREATE UNIQUE INDEX "members_multisig_address_channel_event_id_status_key" ON "members"("multisig_address", "channel_event_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "licenses_digest_key" ON "licenses"("digest");

-- CreateIndex
CREATE UNIQUE INDEX "contacts_event_id_key" ON "contacts"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "contacts_following_multisig_address_follower_multisig_addre_key" ON "contacts"("following_multisig_address", "follower_multisig_address", "status");

-- CreateIndex
CREATE UNIQUE INDEX "campaigns_digest_key" ON "campaigns"("digest");

-- CreateIndex
CREATE UNIQUE INDEX "campaigns_event_id_key" ON "campaigns"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "campaign_referrals_digest_key" ON "campaign_referrals"("digest");

-- CreateIndex
CREATE UNIQUE INDEX "campaign_referrals_code_key" ON "campaign_referrals"("code");

-- CreateIndex
CREATE UNIQUE INDEX "campaign_referrals_referrer_address_campaign_event_id_key" ON "campaign_referrals"("referrer_address", "campaign_event_id");

-- CreateIndex
CREATE UNIQUE INDEX "campaign_claims_digest_key" ON "campaign_claims"("digest");

-- CreateIndex
CREATE UNIQUE INDEX "campaign_claims_referee_address_campaign_event_id_key" ON "campaign_claims"("referee_address", "campaign_event_id");

-- CreateIndex
CREATE UNIQUE INDEX "campaign_follows_follower_address_campaign_event_id_status_key" ON "campaign_follows"("follower_address", "campaign_event_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "campaign_chats_event_id_key" ON "campaign_chats"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "campaign_chats_campaign_event_id_status_multisig_address_key" ON "campaign_chats"("campaign_event_id", "status", "multisig_address");

-- CreateIndex
CREATE UNIQUE INDEX "campaign_topups_digest_key" ON "campaign_topups"("digest");

-- CreateIndex
CREATE UNIQUE INDEX "coins_type_name_key" ON "coins"("type_name");

-- AddForeignKey
ALTER TABLE "passkey_credentials" ADD CONSTRAINT "passkey_credentials_userId_fkey" FOREIGN KEY ("userId") REFERENCES "passkey_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transaction_balances" ADD CONSTRAINT "transaction_balances_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "transactions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
