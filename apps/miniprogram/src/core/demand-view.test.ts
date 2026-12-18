import type { DemandResponse, PublishedDemandResponse } from '@mentor/api-contracts';
import { describe, expect, it } from 'vitest';

import { describeMyDemand, describePublishedDemand } from './demand-view';

const base = {
  id: 'demand-1',
  cityCode: 'BEIJING',
  district: '海淀',
  gradeBand: 'JUNIOR' as const,
  gradeCode: 'JUNIOR_2' as const,
  subjectCode: 'MATH',
  description: '数学基础提升',
  createdAt: '2026-12-18T00:00:00.000Z',
};

describe('demand views', () => {
  it('shows the parent the review target and the rejection reason code', () => {
    const pending: DemandResponse = {
      ...base,
      status: 'PENDING_REVIEW',
      reviewDueAt: '2026-12-18T12:00:00.000Z',
      reviewReasonCode: null,
      reviewedAt: null,
    };
    const view = describeMyDemand(pending);
    expect(view.statusText).toContain('12 小时');
    expect(view.title).toContain('初二');
    expect(view.title).toContain('数学');

    const rejected = describeMyDemand({
      ...pending,
      status: 'REJECTED',
      reviewReasonCode: 'POLICY_VIOLATION',
    });
    expect(rejected.reviewNote).toBe('原因代码：POLICY_VIOLATION');
  });

  it('shows providers only public demand content', () => {
    const published: PublishedDemandResponse = base;
    const view = describePublishedDemand(published);
    expect(view.title).toContain('海淀');
    expect(JSON.stringify(view)).not.toContain('parent');
  });
});
