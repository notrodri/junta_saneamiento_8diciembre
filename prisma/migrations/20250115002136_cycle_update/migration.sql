/*
  Warnings:

  - A unique constraint covering the columns `[cycle_year,cycle_month]` on the table `cycles` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "ReadingStatus" AS ENUM ('DRAFT', 'VERIFIED', 'BILLED', 'CANCELED');

-- CreateEnum
CREATE TYPE "CycleStatus" AS ENUM ('PENDING', 'BILLED', 'ACTIVE');

-- DropForeignKey
ALTER TABLE "readings" DROP CONSTRAINT "readings_invoice_id_fkey";

-- AlterTable
ALTER TABLE "cycles" ADD COLUMN     "cycle_status" "CycleStatus" NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "readings" ADD COLUMN     "consumption" DECIMAL(10,2),
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "status" "ReadingStatus" NOT NULL DEFAULT 'DRAFT',
ADD COLUMN     "updated_at" TIMESTAMP(3),
ADD COLUMN     "verified_at" TIMESTAMP(3),
ADD COLUMN     "verified_by" INTEGER,
ALTER COLUMN "invoice_id" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "cycles_cycle_year_cycle_month_key" ON "cycles"("cycle_year", "cycle_month");

-- CreateIndex
CREATE INDEX "readings_cycle_id_status_idx" ON "readings"("cycle_id", "status");

-- CreateIndex
CREATE INDEX "readings_meter_id_status_idx" ON "readings"("meter_id", "status");

-- AddForeignKey
ALTER TABLE "readings" ADD CONSTRAINT "readings_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("invoice_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "readings" ADD CONSTRAINT "readings_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
