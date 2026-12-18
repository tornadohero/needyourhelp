-- Tutoring demands: parent-authored, admin-reviewed requests visible only to
-- eligible providers after approval. `specs/02`, `specs/04`, `specs/05`, `specs/07`.
CREATE TYPE "DemandGradeBand" AS ENUM ('PRIMARY', 'JUNIOR', 'SENIOR', 'UNIVERSITY');
CREATE TYPE "DemandStatus" AS ENUM ('PENDING_REVIEW', 'APPROVED', 'REJECTED');

CREATE TABLE "tutoring_demands" (
    "id" UUID NOT NULL,
    "parent_user_id" UUID NOT NULL,
    "city_code" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "grade_band" "DemandGradeBand" NOT NULL,
    "subject_code" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "DemandStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "review_due_at" TIMESTAMPTZ NOT NULL,
    "review_reason_code" TEXT,
    "review_note" TEXT,
    "reviewed_at" TIMESTAMPTZ,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,
    "deleted_at" TIMESTAMPTZ,

    CONSTRAINT "tutoring_demands_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "tutoring_demands_status_review_due_at_idx" ON "tutoring_demands"("status", "review_due_at");
CREATE INDEX "tutoring_demands_parent_user_id_created_at_idx" ON "tutoring_demands"("parent_user_id", "created_at" DESC);
CREATE INDEX "tutoring_demands_city_code_subject_code_status_created_at_idx" ON "tutoring_demands"("city_code", "subject_code", "status", "created_at" DESC);

ALTER TABLE "tutoring_demands" ADD CONSTRAINT "tutoring_demands_parent_user_id_fkey" FOREIGN KEY ("parent_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
