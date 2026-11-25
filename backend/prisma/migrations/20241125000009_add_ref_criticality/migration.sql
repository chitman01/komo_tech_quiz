CREATE TABLE "ref_criticality" (
  "id"             SERIAL       NOT NULL,
  "code"           CHAR(1)      NOT NULL,
  "name_th"        VARCHAR(60)  NOT NULL,
  "max_defer_days" INTEGER      NULL,
  CONSTRAINT "ref_criticality_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ref_criticality_code_key" ON "ref_criticality"("code");

INSERT INTO "ref_criticality" ("id","code","name_th","max_defer_days") VALUES
  (1, 'A', 'วิกฤตสูง', 30),
  (2, 'B', 'วิกฤตปานกลาง', NULL),
  (3, 'C', 'วิกฤตต่ำ', NULL);

ALTER TABLE "equipment" ADD COLUMN "criticality_id" INTEGER;
UPDATE "equipment" SET "criticality_id" = (
  SELECT id FROM "ref_criticality" WHERE code = equipment.criticality
);
ALTER TABLE "equipment" ALTER COLUMN "criticality_id" SET NOT NULL;
ALTER TABLE "equipment" ADD CONSTRAINT "equipment_criticality_id_fkey"
  FOREIGN KEY ("criticality_id") REFERENCES "ref_criticality"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "equipment" DROP COLUMN "criticality";
