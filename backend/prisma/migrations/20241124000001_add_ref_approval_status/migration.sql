-- CreateTable: reference table for approval statuses
CREATE TABLE "ref_approval_status" (
    "code"    VARCHAR(20) NOT NULL,
    "name_th" VARCHAR(60) NOT NULL,

    CONSTRAINT "ref_approval_status_pkey" PRIMARY KEY ("code")
);

-- Seed reference data
INSERT INTO "ref_approval_status" ("code", "name_th") VALUES
    ('pending',  'รออนุมัติ'),
    ('approved', 'อนุมัติ'),
    ('rejected', 'ปฏิเสธ');

-- AddForeignKey: deferral_request.status → ref_approval_status.code
ALTER TABLE "deferral_request"
    ADD CONSTRAINT "deferral_request_status_fkey"
    FOREIGN KEY ("status") REFERENCES "ref_approval_status"("code")
    ON DELETE RESTRICT ON UPDATE CASCADE;
