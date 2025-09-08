/*
  Warnings:

  - You are about to drop the column `user_id` on the `invoices` table. All the data in the column will be lost.
  - Added the required column `iva_amount` to the `invoices` table without a default value. This is not possible if the table is not empty.
  - Added the required column `meter_id` to the `invoices` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "invoices" DROP CONSTRAINT "invoices_user_id_fkey";

-- AlterTable
ALTER TABLE "invoice_details" ADD COLUMN     "note" TEXT,
ADD COLUMN     "paymentMethod" TEXT,
ADD COLUMN     "receiptNumber" TEXT;

-- AlterTable
ALTER TABLE "invoices" DROP COLUMN "user_id",
ADD COLUMN     "iva_amount" DECIMAL(10,2) NOT NULL,
ADD COLUMN     "meter_id" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "readings" ADD COLUMN     "input_type" TEXT,
ADD COLUMN     "observations" TEXT;

-- AlterTable
ALTER TABLE "system_configs" ADD COLUMN     "note" TEXT,
ADD COLUMN     "updatedBy" TEXT;

-- CreateIndex
CREATE INDEX "invoices_meter_id_invoice_status_idx" ON "invoices"("meter_id", "invoice_status");

-- CreateIndex
CREATE INDEX "invoices_invoice_issue_date_idx" ON "invoices"("invoice_issue_date");

-- CreateIndex
CREATE INDEX "meters_user_id_meter_status_idx" ON "meters"("user_id", "meter_status");

-- CreateIndex
CREATE INDEX "meters_meter_number_idx" ON "meters"("meter_number");

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_meter_id_fkey" FOREIGN KEY ("meter_id") REFERENCES "meters"("meter_id") ON DELETE RESTRICT ON UPDATE CASCADE;
