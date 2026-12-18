/**
 * Tutoring demand contract.
 *
 * Source of truth: `specs/02` §TutoringDemand, `specs/04` §tutoring_demands,
 * `specs/05` §Tutoring demands, `specs/07` §Resource permissions.
 *
 * Public/provider payloads are allowlists: no parent user id, no child data,
 * no internal review notes. The 12h due time is a target, not an auto-publish.
 */

export const DEMAND_GRADE_BANDS = ['PRIMARY', 'JUNIOR', 'SENIOR', 'UNIVERSITY'] as const;
export type DemandGradeBand = (typeof DEMAND_GRADE_BANDS)[number];

/** Exact school year. The broad band is derived from this, never trusted from the client. */
export const DEMAND_GRADE_CODES = [
  'PRIMARY_1',
  'PRIMARY_2',
  'PRIMARY_3',
  'PRIMARY_4',
  'PRIMARY_5',
  'PRIMARY_6',
  'JUNIOR_1',
  'JUNIOR_2',
  'JUNIOR_3',
  'SENIOR_1',
  'SENIOR_2',
  'SENIOR_3',
  'UNIVERSITY_1',
  'UNIVERSITY_2',
  'UNIVERSITY_3',
  'UNIVERSITY_4',
] as const;
export type DemandGradeCode = (typeof DEMAND_GRADE_CODES)[number];

export function gradeBandOf(gradeCode: DemandGradeCode): DemandGradeBand {
  if (gradeCode.startsWith('PRIMARY_')) {
    return 'PRIMARY';
  }
  if (gradeCode.startsWith('JUNIOR_')) {
    return 'JUNIOR';
  }
  if (gradeCode.startsWith('SENIOR_')) {
    return 'SENIOR';
  }
  return 'UNIVERSITY';
}

/** Subjects available at each stage; the client mirrors this list for pickers. */
export const DEMAND_SUBJECTS_BY_GRADE_BAND: Readonly<Record<DemandGradeBand, readonly string[]>> = {
  PRIMARY: ['CHINESE', 'MATH', 'ENGLISH'],
  JUNIOR: ['CHINESE', 'MATH', 'ENGLISH', 'PHYSICS', 'CHEMISTRY', 'BIOLOGY'],
  SENIOR: ['CHINESE', 'MATH', 'ENGLISH', 'PHYSICS', 'CHEMISTRY', 'BIOLOGY'],
  UNIVERSITY: ['MATH', 'ENGLISH', 'PHYSICS', 'CHEMISTRY'],
};

export const DEMAND_STATUSES = ['PENDING_REVIEW', 'APPROVED', 'REJECTED'] as const;
export type DemandStatus = (typeof DEMAND_STATUSES)[number];

export const DEMAND_DESCRIPTION_MAX = 1000;
export const DEMAND_REVIEW_TARGET_HOURS = 12;

/** Author's own view: includes private review state, never child data. */
export interface DemandResponse {
  id: string;
  cityCode: string;
  district: string;
  gradeBand: DemandGradeBand;
  gradeCode: DemandGradeCode;
  subjectCode: string;
  description: string;
  status: DemandStatus;
  /** ISO-8601; creation + 12h. */
  reviewDueAt: string;
  /** Uppercase reason code, only present after a review. */
  reviewReasonCode: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

/** What an eligible provider may see after admin approval. */
export interface PublishedDemandResponse {
  id: string;
  cityCode: string;
  district: string;
  gradeBand: DemandGradeBand;
  gradeCode: DemandGradeCode;
  subjectCode: string;
  description: string;
  createdAt: string;
}

export interface DemandListResponse {
  items: DemandResponse[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PublishedDemandListResponse {
  items: PublishedDemandResponse[];
  total: number;
  page: number;
  pageSize: number;
}

/** Admin queue row: internal fields are allowed here. */
export interface AdminDemandResponse extends DemandResponse {
  parentDisplayName: string;
  reviewNote: string | null;
  deletedAt: string | null;
}

export interface AdminDemandListResponse {
  items: AdminDemandResponse[];
  total: number;
  page: number;
  pageSize: number;
}
