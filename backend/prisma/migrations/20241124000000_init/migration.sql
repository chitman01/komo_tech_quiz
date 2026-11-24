-- CreateTable
CREATE TABLE "app_user" (
    "id" INTEGER NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "full_name" VARCHAR(120) NOT NULL,
    "role" VARCHAR(30) NOT NULL,

    CONSTRAINT "app_user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "equipment" (
    "id" INTEGER NOT NULL,
    "tag_no" VARCHAR(30) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "location" VARCHAR(60) NOT NULL,
    "criticality" CHAR(1) NOT NULL,
    "next_due_date" DATE NOT NULL,

    CONSTRAINT "equipment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "deferral_request" (
    "id" SERIAL NOT NULL,
    "equipment_id" INTEGER NOT NULL,
    "requester_id" INTEGER NOT NULL,
    "requested_date" DATE NOT NULL,
    "original_due_date" DATE NOT NULL,
    "reason" TEXT NOT NULL,
    "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
    "reviewer_id" INTEGER,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "deferral_request_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "app_user_username_key" ON "app_user"("username");

-- CreateIndex
CREATE UNIQUE INDEX "equipment_tag_no_key" ON "equipment"("tag_no");

-- AddForeignKey
ALTER TABLE "deferral_request" ADD CONSTRAINT "deferral_request_equipment_id_fkey" FOREIGN KEY ("equipment_id") REFERENCES "equipment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deferral_request" ADD CONSTRAINT "deferral_request_requester_id_fkey" FOREIGN KEY ("requester_id") REFERENCES "app_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deferral_request" ADD CONSTRAINT "deferral_request_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "app_user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
