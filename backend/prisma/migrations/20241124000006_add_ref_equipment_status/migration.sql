-- CreateTable ref_equipment_status
CREATE TABLE "ref_equipment_status" (
    "id"      SERIAL NOT NULL,
    "code"    VARCHAR(30) NOT NULL,
    "name_th" VARCHAR(60) NOT NULL,
    CONSTRAINT "ref_equipment_status_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ref_equipment_status_code_key" ON "ref_equipment_status"("code");

-- Seed reference rows
INSERT INTO "ref_equipment_status" ("id", "code", "name_th") VALUES
  (1, 'active',    'ใช้งาน'),
  (2, 'inactive',  'ยกเลิก'),
  (3, 'deferring', 'อยู่ระหว่างเลื่อนกำหนด');

-- AddColumn equipment.status_id (nullable first for backfill)
ALTER TABLE "equipment" ADD COLUMN "status_id" INTEGER;

-- Backfill existing rows to 'active'
UPDATE "equipment" SET "status_id" = 1;

-- Set NOT NULL and add FK constraint
ALTER TABLE "equipment" ALTER COLUMN "status_id" SET NOT NULL;
ALTER TABLE "equipment" ADD CONSTRAINT "equipment_status_id_fkey"
  FOREIGN KEY ("status_id") REFERENCES "ref_equipment_status"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
