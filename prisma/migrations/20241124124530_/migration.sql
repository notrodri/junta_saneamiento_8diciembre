/*
  Warnings:

  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'PLUMBER', 'SECRETARY', 'ACCOUNTANT', 'CLIENT');

-- CreateEnum
CREATE TYPE "InvoiceStatus" AS ENUM ('PENDING', 'PAID', 'OVERDUE', 'CANCELED');

-- CreateEnum
CREATE TYPE "MeterStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'MAINTENANCE', 'REMOVED');

-- CreateEnum
CREATE TYPE "ClaimStatus" AS ENUM ('OPEN', 'IN_PROCESS', 'RESOLVED', 'CLOSED');

-- DropTable
DROP TABLE "User";

-- CreateTable
CREATE TABLE "cycles" (
    "cycle_id" SERIAL NOT NULL,
    "cycle_year" INTEGER NOT NULL,
    "cycle_month" INTEGER NOT NULL,
    "cycle_start_date" DATE,
    "cycle_end_date" DATE,

    CONSTRAINT "cycles_pkey" PRIMARY KEY ("cycle_id")
);

-- CreateTable
CREATE TABLE "users" (
    "user_id" SERIAL NOT NULL,
    "user_role" "UserRole" NOT NULL DEFAULT 'CLIENT',
    "user_first_name" VARCHAR(191) NOT NULL,
    "user_last_name" VARCHAR(191) NOT NULL,
    "user_email" VARCHAR(191) NOT NULL,
    "user_phone" VARCHAR(191),
    "user_address" VARCHAR(191),
    "user_password" TEXT NOT NULL,
    "user_registered_at" DATE NOT NULL,
    "user_last_login" DATE,

    CONSTRAINT "users_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "invoices" (
    "invoice_id" SERIAL NOT NULL,
    "invoice_status" "InvoiceStatus" NOT NULL DEFAULT 'PENDING',
    "user_id" INTEGER NOT NULL,
    "invoice_issue_date" DATE NOT NULL,
    "invoice_due_date" DATE NOT NULL,
    "invoice_amount" DECIMAL(10,2) NOT NULL,
    "invoice_penalty_amount" DECIMAL(10,2),
    "invoice_total_amount" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("invoice_id")
);

-- CreateTable
CREATE TABLE "invoice_details" (
    "invoice_detail_id" SERIAL NOT NULL,
    "invoice_id" INTEGER NOT NULL,
    "detail_paid_amount" DECIMAL(10,2) NOT NULL,
    "detail_payment_date" DATE NOT NULL,

    CONSTRAINT "invoice_details_pkey" PRIMARY KEY ("invoice_detail_id")
);

-- CreateTable
CREATE TABLE "meters" (
    "meter_id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "meter_status" "MeterStatus" NOT NULL DEFAULT 'ACTIVE',
    "meter_number" VARCHAR(191),
    "meter_location" VARCHAR(191) NOT NULL,
    "meter_installation_date" DATE NOT NULL,
    "meter_last_reading" DECIMAL(10,2),
    "meter_last_reading_date" DATE,

    CONSTRAINT "meters_pkey" PRIMARY KEY ("meter_id")
);

-- CreateTable
CREATE TABLE "readings" (
    "reading_id" SERIAL NOT NULL,
    "cycle_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "invoice_id" INTEGER NOT NULL,
    "meter_id" INTEGER NOT NULL,
    "reading_date" DATE NOT NULL,
    "previous_reading" DECIMAL(10,2) NOT NULL,
    "current_reading" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "readings_pkey" PRIMARY KEY ("reading_id")
);

-- CreateTable
CREATE TABLE "claims" (
    "claim_id" SERIAL NOT NULL,
    "claim_status" "ClaimStatus" NOT NULL DEFAULT 'OPEN',
    "user_id" INTEGER NOT NULL,
    "claim_description" TEXT NOT NULL,
    "claim_date" DATE NOT NULL,

    CONSTRAINT "claims_pkey" PRIMARY KEY ("claim_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_user_email_key" ON "users"("user_email");

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_details" ADD CONSTRAINT "invoice_details_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("invoice_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meters" ADD CONSTRAINT "meters_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "readings" ADD CONSTRAINT "readings_cycle_id_fkey" FOREIGN KEY ("cycle_id") REFERENCES "cycles"("cycle_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "readings" ADD CONSTRAINT "readings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "readings" ADD CONSTRAINT "readings_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("invoice_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "readings" ADD CONSTRAINT "readings_meter_id_fkey" FOREIGN KEY ("meter_id") REFERENCES "meters"("meter_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
