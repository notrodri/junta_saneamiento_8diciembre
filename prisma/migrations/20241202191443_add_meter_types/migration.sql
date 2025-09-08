/*
  Warnings:

  - Added the required column `category_id` to the `meters` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "MeterType" AS ENUM ('RESIDENTIAL', 'COMMERCIAL', 'INDUSTRIAL', 'VERTICAL_BUILDING');

-- AlterEnum
ALTER TYPE "ClaimStatus" ADD VALUE 'CANCELED';

-- DropIndex
DROP INDEX "claim_types_name_key";

-- AlterTable
ALTER TABLE "meters" ADD COLUMN     "category_id" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "meter_categories" (
    "id" SERIAL NOT NULL,
    "type" "MeterType" NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "minimumConsumption" INTEGER NOT NULL,
    "minimumRate" DECIMAL(10,2) NOT NULL,
    "additionalRate" DECIMAL(10,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "meter_categories_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "meters" ADD CONSTRAINT "meters_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "meter_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
