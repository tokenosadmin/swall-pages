-- CreateTable
CREATE TABLE "apple_user" (
    "id" TEXT NOT NULL,
    "iss" TEXT NOT NULL,
    "aud" TEXT NOT NULL,
    "sub" TEXT NOT NULL,
    "name" TEXT,
    "first_name" TEXT,
    "given_name" TEXT,
    "email" TEXT,
    "create_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "apple_user_pkey" PRIMARY KEY ("id")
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
    "index" INTEGER NOT NULL,
    "create_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_at" TIMESTAMP(3) NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL,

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
    "status" TEXT NOT NULL,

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
CREATE TABLE "events" (
    "id" TEXT NOT NULL,
    "event_id" BYTEA NOT NULL,
    "event_pubkey" BYTEA NOT NULL,
    "event_kind" INTEGER NOT NULL,
    "event_created_at" INTEGER NOT NULL,
    "event_content" TEXT NOT NULL,
    "event_tags" TEXT NOT NULL,
    "event_signature" BYTEA NOT NULL,
    "first_seen" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),
    "event_deduplication" TEXT,
    "remote_address" INET NOT NULL,
    "expires_at" INTEGER,
    "tx_hash" TEXT,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "profiles" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "ckb_address" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "parent_code" TEXT,
    "full_name" TEXT,
    "user_name" TEXT,
    "email" TEXT,
    "website" TEXT,
    "bio" TEXT,
    "avatar" TEXT,
    "status" TEXT NOT NULL,
    "joined" TIMESTAMP(3),
    "created_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3),

    CONSTRAINT "profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "channels" (
    "id" TEXT NOT NULL,
    "tx_hash" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "ckb_address" TEXT NOT NULL,
    "banner" TEXT,
    "channel_name" TEXT NOT NULL,
    "channel_description" TEXT,
    "bonding_curve_type" TEXT,
    "param" INTEGER,
    "tx_status" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "channels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "posts" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "ckb_address" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "channel_event_id" TEXT NOT NULL,
    "image" TEXT,
    "caption" TEXT,
    "status" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "posts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "replies" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "ckb_address" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "channel_event_id" TEXT NOT NULL,
    "post_event_id" TEXT NOT NULL,
    "image" TEXT,
    "caption" TEXT,
    "status" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "replies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chats" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "ckb_address" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "channel_event_id" TEXT NOT NULL,
    "image" TEXT,
    "text_message" TEXT,
    "status" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "chats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "members" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "ckb_address" TEXT NOT NULL,
    "channel_event_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "members_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "licenses" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "ckb_address" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "channel_event_id" TEXT NOT NULL,
    "lower_budget_price" INTEGER,
    "higher_buget_price" INTEGER,
    "actual_price" INTEGER,
    "number_of_holders" INTEGER,
    "param" INTEGER,
    "status" TEXT NOT NULL,
    "tx_hash" TEXT NOT NULL,
    "tx_status" TEXT NOT NULL,
    "tx_type" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "licenses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contacts" (
    "id" TEXT NOT NULL,
    "pubkey" TEXT NOT NULL,
    "follower_pubkey" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "deleted_event_id" TEXT,
    "status" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contacts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "apple_user_iss_aud_sub_key" ON "apple_user"("iss", "aud", "sub");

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
CREATE UNIQUE INDEX "events_event_id_key" ON "events"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_pubkey_key" ON "profiles"("pubkey");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_event_id_key" ON "profiles"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_ckb_address_key" ON "profiles"("ckb_address");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_code_key" ON "profiles"("code");

-- CreateIndex
CREATE UNIQUE INDEX "channels_tx_hash_key" ON "channels"("tx_hash");

-- CreateIndex
CREATE UNIQUE INDEX "channels_event_id_key" ON "channels"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "posts_event_id_key" ON "posts"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "replies_event_id_key" ON "replies"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "chats_event_id_key" ON "chats"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "members_pubkey_channel_event_id_key" ON "members"("pubkey", "channel_event_id");

-- CreateIndex
CREATE UNIQUE INDEX "licenses_event_id_key" ON "licenses"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "contacts_event_id_key" ON "contacts"("event_id");

-- CreateIndex
CREATE UNIQUE INDEX "contacts_pubkey_follower_pubkey_status_key" ON "contacts"("pubkey", "follower_pubkey", "status");

-- AddForeignKey
ALTER TABLE "passkey_credentials" ADD CONSTRAINT "passkey_credentials_userId_fkey" FOREIGN KEY ("userId") REFERENCES "passkey_users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
