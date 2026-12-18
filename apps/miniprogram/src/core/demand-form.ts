/**
 * Parent demand form (V1).
 *
 * The parent chooses city/district, the exact school year and a subject allowed
 * for that stage, then writes the core need. Status, reviewer, parent identity
 * and child data are never part of the request: the server derives all of them
 * (`specs/05`, `specs/07`, `specs/10`).
 */
import type { DemandGradeBand, DemandGradeCode } from '@mentor/api-contracts';

/** Mirrors the server's `DEMAND_DESCRIPTION_MAX`. */
export const DEMAND_DESCRIPTION_MAX = 1000;

export const GRADE_BAND_OPTIONS: ReadonlyArray<{ code: DemandGradeBand; label: string }> = [
  { code: 'PRIMARY', label: '小学' },
  { code: 'JUNIOR', label: '初中' },
  { code: 'SENIOR', label: '高中' },
  { code: 'UNIVERSITY', label: '大学' },
];

/** Mirrors the server's `DEMAND_GRADE_CODES`. */
export const GRADE_OPTIONS: ReadonlyArray<{
  code: DemandGradeCode;
  band: DemandGradeBand;
  label: string;
}> = [
  { code: 'PRIMARY_1', band: 'PRIMARY', label: '小学一年级' },
  { code: 'PRIMARY_2', band: 'PRIMARY', label: '小学二年级' },
  { code: 'PRIMARY_3', band: 'PRIMARY', label: '小学三年级' },
  { code: 'PRIMARY_4', band: 'PRIMARY', label: '小学四年级' },
  { code: 'PRIMARY_5', band: 'PRIMARY', label: '小学五年级' },
  { code: 'PRIMARY_6', band: 'PRIMARY', label: '小学六年级' },
  { code: 'JUNIOR_1', band: 'JUNIOR', label: '初一' },
  { code: 'JUNIOR_2', band: 'JUNIOR', label: '初二' },
  { code: 'JUNIOR_3', band: 'JUNIOR', label: '初三' },
  { code: 'SENIOR_1', band: 'SENIOR', label: '高一' },
  { code: 'SENIOR_2', band: 'SENIOR', label: '高二' },
  { code: 'SENIOR_3', band: 'SENIOR', label: '高三' },
  { code: 'UNIVERSITY_1', band: 'UNIVERSITY', label: '大学一年级' },
  { code: 'UNIVERSITY_2', band: 'UNIVERSITY', label: '大学二年级' },
  { code: 'UNIVERSITY_3', band: 'UNIVERSITY', label: '大学三年级' },
  { code: 'UNIVERSITY_4', band: 'UNIVERSITY', label: '大学四年级' },
];

const SUBJECT_LABELS: Record<string, string> = {
  CHINESE: '语文',
  MATH: '数学',
  ENGLISH: '英语',
  PHYSICS: '物理',
  CHEMISTRY: '化学',
  BIOLOGY: '生物',
};

/** Mirrors the server's `DEMAND_SUBJECTS_BY_GRADE_BAND`. */
export const SUBJECTS_BY_GRADE_BAND: Readonly<Record<DemandGradeBand, readonly string[]>> = {
  PRIMARY: ['CHINESE', 'MATH', 'ENGLISH'],
  JUNIOR: ['CHINESE', 'MATH', 'ENGLISH', 'PHYSICS', 'CHEMISTRY', 'BIOLOGY'],
  SENIOR: ['CHINESE', 'MATH', 'ENGLISH', 'PHYSICS', 'CHEMISTRY', 'BIOLOGY'],
  UNIVERSITY: ['MATH', 'ENGLISH', 'PHYSICS', 'CHEMISTRY'],
};

/** Mirrors the server's `DEMAND_GRADE_CODES` (used by drift tests). */
export const DEMAND_GRADE_CODES: readonly DemandGradeCode[] = GRADE_OPTIONS.map(
  (option) => option.code,
);

export function gradeOptionsForBand(band: string): typeof GRADE_OPTIONS {
  return GRADE_OPTIONS.filter((option) => option.band === band);
}

export function subjectOptionsForBand(band: string): { code: string; label: string }[] {
  const codes = SUBJECTS_BY_GRADE_BAND[band as DemandGradeBand] ?? [];
  return codes.map((code) => ({ code, label: SUBJECT_LABELS[code] ?? code }));
}

export function gradeLabel(code: string): string {
  return GRADE_OPTIONS.find((option) => option.code === code)?.label ?? code;
}

export function subjectLabel(code: string): string {
  return SUBJECT_LABELS[code] ?? code;
}

export interface DemandDraft {
  cityCode: string;
  district: string;
  /** UI grouping only; the server derives it from `gradeCode`. */
  gradeBand: string;
  gradeCode: string;
  subjectCode: string;
  description: string;
}

export function newDemandDraft(cityCode = ''): DemandDraft {
  return {
    cityCode,
    district: '',
    gradeBand: '',
    gradeCode: '',
    subjectCode: '',
    description: '',
  };
}

export function withDescription(draft: DemandDraft, description: string): DemandDraft {
  return { ...draft, description: description.slice(0, DEMAND_DESCRIPTION_MAX) };
}

export type DemandProblem =
  | 'NO_CITY'
  | 'NO_DISTRICT'
  | 'NO_GRADE_BAND'
  | 'NO_GRADE'
  | 'NO_SUBJECT'
  | 'SUBJECT_NOT_ALLOWED'
  | 'NO_DESCRIPTION'
  | 'DESCRIPTION_TOO_LONG';

export const DEMAND_PROBLEM_TEXTS: Record<DemandProblem, string> = {
  NO_CITY: '请选择所在城市。',
  NO_DISTRICT: '请填写所在城区。',
  NO_GRADE_BAND: '请选择年级阶段。',
  NO_GRADE: '请选择具体年级。',
  NO_SUBJECT: '请选择家教科目。',
  SUBJECT_NOT_ALLOWED: '该年级阶段不支持所选科目，请重新选择。',
  NO_DESCRIPTION: '请写下核心诉求。',
  DESCRIPTION_TOO_LONG: `需求描述不能超过 ${DEMAND_DESCRIPTION_MAX} 字。`,
};

export function demandProblems(draft: DemandDraft): DemandProblem[] {
  const problems: DemandProblem[] = [];
  if (draft.cityCode.trim() === '') {
    problems.push('NO_CITY');
  }
  if (draft.district.trim() === '') {
    problems.push('NO_DISTRICT');
  }
  const band = GRADE_BAND_OPTIONS.find((option) => option.code === draft.gradeBand);
  if (band === undefined) {
    problems.push('NO_GRADE_BAND');
  }
  const grade = GRADE_OPTIONS.find(
    (option) => option.code === draft.gradeCode && option.band === draft.gradeBand,
  );
  if (grade === undefined) {
    problems.push('NO_GRADE');
  }
  const allowed = SUBJECTS_BY_GRADE_BAND[draft.gradeBand as DemandGradeBand] ?? [];
  if (draft.subjectCode === '') {
    problems.push('NO_SUBJECT');
  } else if (!allowed.includes(draft.subjectCode)) {
    problems.push('SUBJECT_NOT_ALLOWED');
  }
  const description = draft.description.trim();
  if (description.length === 0) {
    problems.push('NO_DESCRIPTION');
  } else if (description.length > DEMAND_DESCRIPTION_MAX) {
    problems.push('DESCRIPTION_TOO_LONG');
  }
  return problems;
}

/** `POST /demands` — strict allowlist, no band, status or ownership fields. */
export interface CreateDemandBody {
  cityCode: string;
  district: string;
  gradeCode: string;
  subjectCode: string;
  description: string;
}

export class DemandIncompleteError extends Error {
  readonly problems: DemandProblem[];

  constructor(problems: DemandProblem[]) {
    super(`Demand is incomplete: ${problems.join(', ')}`);
    this.name = 'DemandIncompleteError';
    this.problems = problems;
  }
}

export function demandRequest(draft: DemandDraft): CreateDemandBody {
  const problems = demandProblems(draft);
  if (problems.length > 0) {
    throw new DemandIncompleteError(problems);
  }
  return {
    cityCode: draft.cityCode.trim().toUpperCase(),
    district: draft.district.trim(),
    gradeCode: draft.gradeCode,
    subjectCode: draft.subjectCode,
    description: draft.description.trim(),
  };
}
