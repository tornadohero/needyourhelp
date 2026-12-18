import type { DemandGradeBand, DemandGradeCode, DemandStatus } from '@mentor/api-contracts';

export type { DemandGradeBand, DemandGradeCode, DemandStatus } from '@mentor/api-contracts';

/** Domain view of `tutoring_demands` (`specs/02`, `specs/04`). */
export interface TutoringDemand {
  id: string;
  parentUserId: string;
  cityCode: string;
  district: string;
  gradeBand: DemandGradeBand;
  gradeCode: DemandGradeCode;
  subjectCode: string;
  description: string;
  status: DemandStatus;
  reviewDueAt: Date;
  reviewReasonCode: string | null;
  reviewNote: string | null;
  reviewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export interface CreateDemandInput {
  parentUserId: string;
  cityCode: string;
  district: string;
  gradeBand: DemandGradeBand;
  gradeCode: DemandGradeCode;
  subjectCode: string;
  description: string;
  reviewDueAt: Date;
}

export interface DemandPage {
  items: TutoringDemand[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DemandQuery {
  page: number;
  pageSize: number;
  cityCode?: string;
  gradeBand?: DemandGradeBand;
  subjectCode?: string;
}

/** Admin queue rows include the author's display name, never child data. */
export interface AdminDemandRow extends TutoringDemand {
  parentDisplayName: string;
}

export interface AdminDemandPage {
  items: AdminDemandRow[];
  total: number;
  page: number;
  pageSize: number;
}
