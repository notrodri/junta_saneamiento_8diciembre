-- AlterTable
ALTER TABLE "claims" ADD COLUMN     "assigned_at" DATE,
ADD COLUMN     "completed_at" DATE,
ADD COLUMN     "notes" TEXT,
ADD COLUMN     "plumber_id" INTEGER,
ADD COLUMN     "started_at" DATE;

-- AddForeignKey
ALTER TABLE "claims" ADD CONSTRAINT "claims_plumber_id_fkey" FOREIGN KEY ("plumber_id") REFERENCES "users"("user_id") ON DELETE SET NULL ON UPDATE CASCADE;
