import { describe, expect, it } from 'vitest';

import {
  assertCreateInput,
  canReview,
  requireReasonCode,
  REVIEW_TARGET_MS,
  reviewDueAt,
} from '../../../src/modules/demands/domain/demand-policy';

const valid = {
  cityCode: 'beijing',
  district: '海淀',
  gradeCode: 'JUNIOR_2',
  subjectCode: 'MATH',
  description: '数学基础提升',
};

describe('demand policy', () => {
  it('sets the review target to 12 hours after creation', () => {
    const now = new Date('2026-12-18T00:00:00.000Z');
    expect(reviewDueAt(now).getTime() - now.getTime()).toBe(REVIEW_TARGET_MS);
  });

  it('accepts a valid parent request and rejects an overlong description', () => {
    expect(() => assertCreateInput(valid)).not.toThrow();
    expect(() => assertCreateInput({ ...valid, description: 'x'.repeat(1001) })).toThrow(/1000/);
  });

  it('rejects an unknown year or a subject outside that stage', () => {
    expect(() => assertCreateInput({ ...valid, gradeCode: 'JUNIOR_9' })).toThrow(/年级/);
    expect(() =>
      assertCreateInput({ ...valid, gradeCode: 'PRIMARY_2', subjectCode: 'PHYSICS' }),
    ).toThrow(/科目/);
  });

  it('only allows review from pending and requires a reason code', () => {
    expect(canReview('PENDING_REVIEW')).toBe(true);
    expect(canReview('APPROVED')).toBe(false);
    expect(requireReasonCode('demand ok')).toBe('DEMAND_OK');
    expect(() => requireReasonCode(undefined)).toThrow();
  });
});
