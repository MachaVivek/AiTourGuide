/*
  Warnings:

  - You are about to drop the column `timestamp` on the `Chat` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Chat" DROP COLUMN "timestamp";

-- AlterTable
ALTER TABLE "ChatMapping" ADD COLUMN     "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
