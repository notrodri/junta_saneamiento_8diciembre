/*
  Warnings:

  - Added the required column `type_id` to the `claims` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "claims" ADD COLUMN     "type_id" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "claim_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "claim_types_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "claim_types_name_key" ON "claim_types"("name");

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_type_id_fkey" FOREIGN KEY ("type_id") REFERENCES "claim_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
