/*
  Warnings:

  - You are about to drop the column `multisig_address` on the `channels` table. All the data in the column will be lost.
  - You are about to drop the column `multisig_address` on the `licenses` table. All the data in the column will be lost.
  - You are about to drop the `channel_metadata` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `license_metadata` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[pubkey,channel_event_id,status]` on the table `members` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `channel_id` to the `channels` table without a default value. This is not possible if the table is not empty.
  - Added the required column `channel_meta_id` to the `channels` table without a default value. This is not possible if the table is not empty.
  - Added the required column `channel_pool_id` to the `channels` table without a default value. This is not possible if the table is not empty.
  - Added the required column `interval_id` to the `channels` table without a default value. This is not possible if the table is not empty.
  - Added the required column `owner` to the `channels` table without a default value. This is not possible if the table is not empty.
  - Added the required column `package_id` to the `channels` table without a default value. This is not possible if the table is not empty.
  - Added the required column `channel_pool_id` to the `licenses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `interval_id` to the `licenses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `license_id` to the `licenses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `license_meta_id` to the `licenses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `owner` to the `licenses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `package_id` to the `licenses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `price` to the `licenses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `licenses` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "members_pubkey_channel_event_id_key";

-- AlterTable
ALTER TABLE "channels" DROP COLUMN "multisig_address",
ADD COLUMN     "channel_id" TEXT NOT NULL,
ADD COLUMN     "channel_meta_id" TEXT NOT NULL,
ADD COLUMN     "channel_pool_id" TEXT NOT NULL,
ADD COLUMN     "interval_id" TEXT NOT NULL,
ADD COLUMN     "owner" TEXT NOT NULL,
ADD COLUMN     "package_id" TEXT NOT NULL,
ALTER COLUMN "pubkey" DROP NOT NULL,
ALTER COLUMN "event_id" DROP NOT NULL,
ALTER COLUMN "channel_name" DROP NOT NULL;

-- AlterTable
ALTER TABLE "licenses" DROP COLUMN "multisig_address",
ADD COLUMN     "channel_pool_id" TEXT NOT NULL,
ADD COLUMN     "interval_id" TEXT NOT NULL,
ADD COLUMN     "license_id" TEXT NOT NULL,
ADD COLUMN     "license_meta_id" TEXT NOT NULL,
ADD COLUMN     "owner" TEXT NOT NULL,
ADD COLUMN     "package_id" TEXT NOT NULL,
ADD COLUMN     "price" TEXT NOT NULL,
ADD COLUMN     "status" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "type" TEXT NOT NULL,
ALTER COLUMN "pubkey" DROP NOT NULL,
ALTER COLUMN "event_id" DROP NOT NULL,
ALTER COLUMN "channel_event_id" DROP NOT NULL,
ALTER COLUMN "lower_budget_price" SET DATA TYPE TEXT,
ALTER COLUMN "higher_buget_price" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "members" ALTER COLUMN "status" SET DEFAULT 'ACTIVE';

-- DropTable
DROP TABLE "channel_metadata";

-- DropTable
DROP TABLE "license_metadata";

-- CreateIndex
CREATE UNIQUE INDEX "members_pubkey_channel_event_id_status_key" ON "members"("pubkey", "channel_event_id", "status");
