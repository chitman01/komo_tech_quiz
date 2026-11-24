-- Drop status column from deferral_request (approval_status_id FK takes over)
ALTER TABLE "deferral_request" DROP COLUMN "status";
