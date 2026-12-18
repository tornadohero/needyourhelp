import {
  DEMAND_DESCRIPTION_MAX,
  DEMAND_GRADE_BANDS,
  DEMAND_GRADE_CODES,
  DEMAND_REVIEW_TARGET_HOURS,
  DEMAND_SUBJECTS_BY_GRADE_BAND,
  gradeBandOf,
  type DemandGradeBand,
  type DemandGradeCode,
  type DemandStatus,
} from '@mentor/api-contracts';

import { demandInvalidRequest } from './demand.errors';

export const MAX_DISTRICT_LENGTH = 64;
export const MAX_CITY_CODE_LENGTH = 32;
export const MAX_SUBJECT_CODE_LENGTH = 32;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;
export const REVIEW_TARGET_MS = DEMAND_REVIEW_TARGET_HOURS * 60 * 60 * 1000;

const REASON_CODE_PATTERN = /^[A-Z0-9_]{2,64}$/;

export function isGradeBand(value: unknown): value is DemandGradeBand {
  return typeof value === 'string' && (DEMAND_GRADE_BANDS as readonly string[]).includes(value);
}

export function isGradeCode(value: unknown): value is DemandGradeCode {
  return typeof value === 'string' && (DEMAND_GRADE_CODES as readonly string[]).includes(value);
}

/** The band is derived from the exact year; no client-supplied band is accepted. */
export function gradeBandFor(gradeCode: DemandGradeCode): DemandGradeBand {
  return gradeBandOf(gradeCode);
}

export function isSubjectForGrade(subjectCode: string, gradeBand: DemandGradeBand): boolean {
  return (DEMAND_SUBJECTS_BY_GRADE_BAND[gradeBand] as readonly string[]).includes(
    subjectCode.toUpperCase(),
  );
}

export function reviewDueAt(from: Date = new Date()): Date {
  return new Date(from.getTime() + REVIEW_TARGET_MS);
}

/** Server-side normalisation: the DTO is a boundary, not the only guard. */
export function assertCreateInput(input: {
  cityCode: string;
  district: string;
  gradeCode: string;
  subjectCode: string;
  description: string;
}): void {
  if (input.cityCode.trim().length === 0 || input.cityCode.length > MAX_CITY_CODE_LENGTH) {
    throw demandInvalidRequest('城市不合法。');
  }
  if (input.district.trim().length === 0 || input.district.length > MAX_DISTRICT_LENGTH) {
    throw demandInvalidRequest('城区不能为空，且不能超过 64 个字符。');
  }
  if (!isGradeCode(input.gradeCode)) {
    throw demandInvalidRequest('年级不合法。');
  }
  const subject = input.subjectCode.trim().toUpperCase();
  if (
    subject.length === 0 ||
    subject.length > MAX_SUBJECT_CODE_LENGTH ||
    !/^[A-Z][A-Z0-9_]*$/.test(subject)
  ) {
    throw demandInvalidRequest('科目代码不合法。');
  }
  if (!isSubjectForGrade(subject, gradeBandFor(input.gradeCode))) {
    throw demandInvalidRequest('该年级阶段不支持所选科目。');
  }
  const description = input.description.trim();
  if (description.length === 0 || description.length > DEMAND_DESCRIPTION_MAX) {
    throw demandInvalidRequest('需求描述需在 1 到 1000 个字符之间。');
  }
}

export function assertPage(page: number): void {
  if (!Number.isInteger(page) || page < 1) {
    throw demandInvalidRequest('页码不合法。');
  }
}

export function assertPageSize(pageSize: number): void {
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > MAX_PAGE_SIZE) {
    throw demandInvalidRequest('每页数量不合法。');
  }
}

export function canReview(status: DemandStatus): boolean {
  return status === 'PENDING_REVIEW';
}

export function requireReasonCode(reasonCode: string | undefined): string {
  const code = (reasonCode ?? '')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');
  if (!REASON_CODE_PATTERN.test(code)) {
    throw demandInvalidRequest('请填写审核原因代码。');
  }
  return code;
}
