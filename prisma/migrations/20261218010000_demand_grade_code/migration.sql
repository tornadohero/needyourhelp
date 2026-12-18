-- Store the exact school year on a tutoring demand. The broad band remains a
-- derived column for existing filtering (`specs/02`, `specs/04`, `specs/05`).
ALTER TABLE "tutoring_demands" ADD COLUMN "grade_code" TEXT;

UPDATE "tutoring_demands"
SET "grade_code" = CASE "grade_band"
  WHEN 'PRIMARY' THEN 'PRIMARY_1'
  WHEN 'JUNIOR' THEN 'JUNIOR_1'
  WHEN 'SENIOR' THEN 'SENIOR_1'
  WHEN 'UNIVERSITY' THEN 'UNIVERSITY_1'
END
WHERE "grade_code" IS NULL;

ALTER TABLE "tutoring_demands" ALTER COLUMN "grade_code" SET NOT NULL;

CREATE INDEX "tutoring_demands_grade_code_subject_code_status_created_at_idx"
  ON "tutoring_demands"("grade_code", "subject_code", "status", "created_at" DESC);
