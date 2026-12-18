import {
  DEMAND_GRADE_CODES as CONTRACT_GRADE_CODES,
  DEMAND_SUBJECTS_BY_GRADE_BAND as CONTRACT_SUBJECTS,
} from '@mentor/api-contracts';
import { describe, expect, it } from 'vitest';

import {
  DEMAND_DESCRIPTION_MAX,
  DEMAND_GRADE_CODES,
  SUBJECTS_BY_GRADE_BAND,
  demandProblems,
  demandRequest,
  gradeOptionsForBand,
  newDemandDraft,
  subjectOptionsForBand,
  withDescription,
} from './demand-form';

const complete = {
  cityCode: 'beijing',
  district: '海淀区',
  gradeBand: 'JUNIOR',
  gradeCode: 'JUNIOR_2',
  subjectCode: 'MATH',
  description: '  数学基础提升  ',
};

describe('demand form', () => {
  it('matches the contract grade and subject lists', () => {
    expect([...DEMAND_GRADE_CODES]).toEqual([...CONTRACT_GRADE_CODES]);
    expect(SUBJECTS_BY_GRADE_BAND).toEqual(CONTRACT_SUBJECTS);
  });

  it('requires every parent-facing field', () => {
    expect(demandProblems(newDemandDraft())).toEqual([
      'NO_CITY',
      'NO_DISTRICT',
      'NO_GRADE_BAND',
      'NO_GRADE',
      'NO_SUBJECT',
      'NO_DESCRIPTION',
    ]);
    expect(demandProblems(complete)).toEqual([]);
  });

  it('links grades and subjects to the selected stage', () => {
    expect(gradeOptionsForBand('JUNIOR').map((option) => option.code)).toEqual([
      'JUNIOR_1',
      'JUNIOR_2',
      'JUNIOR_3',
    ]);
    expect(subjectOptionsForBand('PRIMARY').map((option) => option.code)).not.toContain('PHYSICS');
    expect(subjectOptionsForBand('JUNIOR').map((option) => option.code)).toContain('PHYSICS');
    expect(
      demandProblems({
        ...complete,
        gradeBand: 'PRIMARY',
        gradeCode: 'PRIMARY_2',
        subjectCode: 'PHYSICS',
      }),
    ).toContain('SUBJECT_NOT_ALLOWED');
  });

  it('caps the description at 1000 characters', () => {
    const draft = withDescription(newDemandDraft(), 'x'.repeat(1200));
    expect(draft.description).toHaveLength(DEMAND_DESCRIPTION_MAX);
    expect(demandProblems(draft)).toContain('NO_CITY');
  });

  it('sends the exact grade code, never the client-derived band', () => {
    expect(demandRequest(complete)).toEqual({
      cityCode: 'BEIJING',
      district: '海淀区',
      gradeCode: 'JUNIOR_2',
      subjectCode: 'MATH',
      description: '数学基础提升',
    });
  });

  it('never adds status, parent id or child data to the request', () => {
    const request = demandRequest(complete) as unknown as Record<string, unknown>;
    expect(request.gradeBand).toBeUndefined();
    expect(request.status).toBeUndefined();
    expect(request.parentUserId).toBeUndefined();
    expect(request.childId).toBeUndefined();
  });
});
