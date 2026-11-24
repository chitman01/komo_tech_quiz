-- CreateTable: reference table for user roles
CREATE TABLE "ref_user_role" (
    "id"      SERIAL NOT NULL,
    "code"    VARCHAR(30) NOT NULL,
    "name_th" VARCHAR(60) NOT NULL,

    CONSTRAINT "ref_user_role_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ref_user_role_code_key" ON "ref_user_role"("code");

-- Seed reference data with fixed IDs
INSERT INTO "ref_user_role" ("id", "code", "name_th") VALUES
    (1, 'requester',          'ผู้ยื่นคำขอ'),
    (2, 'supervisor',         'หัวหน้างาน'),
    (3, 'department_manager', 'ผู้จัดการฝ่าย');

SELECT setval(pg_get_serial_sequence('"ref_user_role"', 'id'), 3);

-- Add role_id (nullable first for backfill)
ALTER TABLE "app_user" ADD COLUMN "role_id" INTEGER;

-- Backfill role_id from existing role column
UPDATE "app_user" u
SET "role_id" = r.id
FROM "ref_user_role" r
WHERE u.role = r.code;

-- Set NOT NULL after backfill
ALTER TABLE "app_user" ALTER COLUMN "role_id" SET NOT NULL;

-- Drop old role column
ALTER TABLE "app_user" DROP COLUMN "role";

-- Add is_active with default true
ALTER TABLE "app_user" ADD COLUMN "is_active" BOOLEAN NOT NULL DEFAULT TRUE;

-- AddForeignKey
ALTER TABLE "app_user"
    ADD CONSTRAINT "app_user_role_id_fkey"
    FOREIGN KEY ("role_id") REFERENCES "ref_user_role"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;
