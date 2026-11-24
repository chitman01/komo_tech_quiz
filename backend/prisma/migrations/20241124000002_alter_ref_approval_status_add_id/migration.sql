-- Drop old FK (status → ref_approval_status.code)
ALTER TABLE "deferral_request" DROP CONSTRAINT "deferral_request_status_fkey";

-- Drop and recreate ref_approval_status with integer id
DROP TABLE "ref_approval_status";

CREATE TABLE "ref_approval_status" (
    "id"      SERIAL NOT NULL,
    "code"    VARCHAR(20) NOT NULL,
    "name_th" VARCHAR(60) NOT NULL,

    CONSTRAINT "ref_approval_status_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ref_approval_status_code_key" ON "ref_approval_status"("code");

-- Seed reference data with fixed IDs
INSERT INTO "ref_approval_status" ("id", "code", "name_th") VALUES
    (1, 'pending',  'รออนุมัติ'),
    (2, 'approved', 'อนุมัติ'),
    (3, 'rejected', 'ปฏิเสธ');

SELECT setval(pg_get_serial_sequence('"ref_approval_status"', 'id'), 3);

-- Add approval_status_id to deferral_request
ALTER TABLE "deferral_request" ADD COLUMN "approval_status_id" INTEGER;

-- Backfill from existing status column
UPDATE "deferral_request" dr
SET "approval_status_id" = ras.id
FROM "ref_approval_status" ras
WHERE dr.status = ras.code;

-- Set NOT NULL after backfill
ALTER TABLE "deferral_request" ALTER COLUMN "approval_status_id" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "deferral_request"
    ADD CONSTRAINT "deferral_request_approval_status_id_fkey"
    FOREIGN KEY ("approval_status_id") REFERENCES "ref_approval_status"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
