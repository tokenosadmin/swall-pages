/*
  Warnings:

  - You are about to drop the column `bonding_curve_type` on the `channels` table. All the data in the column will be lost.
  - You are about to drop the column `ckb_address` on the `channels` table. All the data in the column will be lost.
  - You are about to drop the column `param` on the `channels` table. All the data in the column will be lost.
  - You are about to drop the column `tx_hash` on the `channels` table. All the data in the column will be lost.
  - You are about to drop the column `tx_status` on the `channels` table. All the data in the column will be lost.
  - You are about to drop the column `ckb_address` on the `chats` table. All the data in the column will be lost.
  - You are about to drop the column `actual_price` on the `licenses` table. All the data in the column will be lost.
  - You are about to drop the column `ckb_address` on the `licenses` table. All the data in the column will be lost.
  - You are about to drop the column `number_of_holders` on the `licenses` table. All the data in the column will be lost.
  - You are about to drop the column `param` on the `licenses` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `licenses` table. All the data in the column will be lost.
  - You are about to drop the column `tx_hash` on the `licenses` table. All the data in the column will be lost.
  - You are about to drop the column `tx_status` on the `licenses` table. All the data in the column will be lost.
  - You are about to drop the column `tx_type` on the `licenses` table. All the data in the column will be lost.
  - You are about to drop the column `ckb_address` on the `members` table. All the data in the column will be lost.
  - You are about to drop the column `ckb_address` on the `posts` table. All the data in the column will be lost.
  - You are about to drop the column `ckb_address` on the `profiles` table. All the data in the column will be lost.
  - You are about to drop the column `ckb_address` on the `replies` table. All the data in the column will be lost.
  - You are about to drop the `apple_user` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `events` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[digest]` on the table `channels` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[digest]` on the table `licenses` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[current_address]` on the table `profiles` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[multisig_address]` on the table `profiles` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `avatar` to the `auth_recovery` table without a default value. This is not possible if the table is not empty.
  - Added the required column `current_address` to the `channels` table without a default value. This is not possible if the table is not empty.
  - Added the required column `digest` to the `channels` table without a default value. This is not possible if the table is not empty.
  - Added the required column `multisig_address` to the `channels` table without a default value. This is not possible if the table is not empty.
  - Added the required column `current_address` to the `chats` table without a default value. This is not possible if the table is not empty.
  - Added the required column `multisig_address` to the `chats` table without a default value. This is not possible if the table is not empty.
  - Added the required column `current_address` to the `licenses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `digest` to the `licenses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `multisig_address` to the `licenses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `current_address` to the `members` table without a default value. This is not possible if the table is not empty.
  - Added the required column `multisig_address` to the `members` table without a default value. This is not possible if the table is not empty.
  - Added the required column `current_address` to the `posts` table without a default value. This is not possible if the table is not empty.
  - Added the required column `multisig_address` to the `posts` table without a default value. This is not possible if the table is not empty.
  - Added the required column `current_address` to the `profiles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `multisig_address` to the `profiles` table without a default value. This is not possible if the table is not empty.
  - Added the required column `current_address` to the `replies` table without a default value. This is not possible if the table is not empty.
  - Added the required column `multisig_address` to the `replies` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "channels_tx_hash_key";

-- DropIndex
DROP INDEX "profiles_ckb_address_key";

-- AlterTable
ALTER TABLE "auth_recovery" ADD COLUMN     "avatar" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "channels" DROP COLUMN "bonding_curve_type",
DROP COLUMN "ckb_address",
DROP COLUMN "param",
DROP COLUMN "tx_hash",
DROP COLUMN "tx_status",
ADD COLUMN     "current_address" TEXT NOT NULL,
ADD COLUMN     "digest" TEXT NOT NULL,
ADD COLUMN     "multisig_address" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "chats" DROP COLUMN "ckb_address",
ADD COLUMN     "current_address" TEXT NOT NULL,
ADD COLUMN     "multisig_address" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "licenses" DROP COLUMN "actual_price",
DROP COLUMN "ckb_address",
DROP COLUMN "number_of_holders",
DROP COLUMN "param",
DROP COLUMN "status",
DROP COLUMN "tx_hash",
DROP COLUMN "tx_status",
DROP COLUMN "tx_type",
ADD COLUMN     "current_address" TEXT NOT NULL,
ADD COLUMN     "digest" TEXT NOT NULL,
ADD COLUMN     "multisig_address" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "members" DROP COLUMN "ckb_address",
ADD COLUMN     "current_address" TEXT NOT NULL,
ADD COLUMN     "multisig_address" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "posts" DROP COLUMN "ckb_address",
ADD COLUMN     "current_address" TEXT NOT NULL,
ADD COLUMN     "multisig_address" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "profiles" DROP COLUMN "ckb_address",
ADD COLUMN     "current_address" TEXT NOT NULL,
ADD COLUMN     "multisig_address" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "replies" DROP COLUMN "ckb_address",
ADD COLUMN     "current_address" TEXT NOT NULL,
ADD COLUMN     "multisig_address" TEXT NOT NULL;

-- DropTable
DROP TABLE "apple_user";

-- DropTable
DROP TABLE "events";

-- CreateTable
CREATE TABLE "channel_metadata" (
    "id" TEXT NOT NULL,
    "multisig_address" TEXT NOT NULL,
    "digest" TEXT NOT NULL,
    "channel_id" TEXT NOT NULL,
    "channel_pool_id" TEXT NOT NULL,
    "channel_meta_id" TEXT NOT NULL,
    "package_id" TEXT NOT NULL,
    "interval_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "channel_metadata_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "license_metadata" (
    "id" TEXT NOT NULL,
    "digest" TEXT NOT NULL,
    "license_id" TEXT NOT NULL,
    "channel_pool_id" TEXT NOT NULL,
    "license_meta_id" TEXT NOT NULL,
    "price" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "package_id" TEXT NOT NULL,
    "interval_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "license_metadata_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "channel_metadata_digest_key" ON "channel_metadata"("digest");

-- CreateIndex
CREATE UNIQUE INDEX "license_metadata_digest_key" ON "license_metadata"("digest");

-- CreateIndex
CREATE UNIQUE INDEX "channels_digest_key" ON "channels"("digest");

-- CreateIndex
CREATE UNIQUE INDEX "licenses_digest_key" ON "licenses"("digest");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_current_address_key" ON "profiles"("current_address");

-- CreateIndex
CREATE UNIQUE INDEX "profiles_multisig_address_key" ON "profiles"("multisig_address");
