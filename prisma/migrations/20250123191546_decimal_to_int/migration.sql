/*
  Warnings:

  - You are about to alter the column `detail_paid_amount` on the `invoice_details` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `invoice_amount` on the `invoices` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `invoice_penalty_amount` on the `invoices` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `invoice_total_amount` on the `invoices` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `erssan_fee` on the `invoices` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `iva_amount` on the `invoices` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `minimumRate` on the `meter_categories` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `additionalRate` on the `meter_categories` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `meter_last_reading` on the `meters` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `previous_reading` on the `readings` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `current_reading` on the `readings` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.
  - You are about to alter the column `consumption` on the `readings` table. The data in that column could be lost. The data in that column will be cast from `Decimal(10,2)` to `Integer`.

*/
-- CreateEnum
CREATE TYPE "WarningStatus" AS ENUM ('NORMAL', 'LAST_WARNING', 'DISCONNECTION');

-- AlterTable
ALTER TABLE "invoice_details" ALTER COLUMN "detail_paid_amount" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "invoices" ADD COLUMN     "previous_debt" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "warning_status" "WarningStatus" NOT NULL DEFAULT 'NORMAL',
ALTER COLUMN "invoice_amount" SET DATA TYPE INTEGER,
ALTER COLUMN "invoice_penalty_amount" SET DATA TYPE INTEGER,
ALTER COLUMN "invoice_total_amount" SET DATA TYPE INTEGER,
ALTER COLUMN "erssan_fee" SET DATA TYPE INTEGER,
ALTER COLUMN "iva_amount" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "meter_categories" ALTER COLUMN "minimumRate" SET DATA TYPE INTEGER,
ALTER COLUMN "additionalRate" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "meters" ALTER COLUMN "meter_last_reading" SET DATA TYPE INTEGER;

-- AlterTable
ALTER TABLE "readings" ALTER COLUMN "previous_reading" SET DATA TYPE INTEGER,
ALTER COLUMN "current_reading" SET DATA TYPE INTEGER,
ALTER COLUMN "consumption" SET DATA TYPE INTEGER;
