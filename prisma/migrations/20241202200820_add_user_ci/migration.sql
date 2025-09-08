/*
  Warnings:

  - Added the required column `user_ci` to the `users` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "users" ADD COLUMN     "user_ci" VARCHAR(20);
UPDATE "users" SET "user_ci" = '0000000' WHERE "user_ci" IS NULL;
ALTER TABLE "users" ALTER COLUMN "user_ci" SET NOT NULL;
