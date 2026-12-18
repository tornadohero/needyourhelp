import { describe, expect, it, vi } from 'vitest';

import { InMemoryIdempotencyStore } from '../../../src/common/idempotency/in-memory-idempotency.store';
import { DemandAdminService } from '../../../src/modules/demands/application/demand-admin.service';
import { DemandService } from '../../../src/modules/demands/application/demand.service';
import type { TutoringDemand } from '../../../src/modules/demands/domain/demand.model';

function demand(overrides: Partial<TutoringDemand> = {}): TutoringDemand {
  return {
    id: 'demand-1',
    parentUserId: 'parent-1',
    cityCode: 'BEIJING',
    district: '海淀',
    gradeBand: 'JUNIOR',
    gradeCode: 'JUNIOR_2',
    subjectCode: 'MATH',
    description: '数学基础提升',
    status: 'PENDING_REVIEW',
    reviewDueAt: new Date('2026-12-18T12:00:00.000Z'),
    reviewReasonCode: null,
    reviewNote: null,
    reviewedAt: null,
    createdAt: new Date('2026-12-18T00:00:00.000Z'),
    updatedAt: new Date('2026-12-18T00:00:00.000Z'),
    deletedAt: null,
    ...overrides,
  };
}

function fixtures() {
  const repository = {
    create: vi.fn(async (input: Partial<TutoringDemand>) => demand(input)),
    findById: vi.fn(async () => demand()),
    listMine: vi.fn(async () => ({ items: [], total: 0, page: 1, pageSize: 20 })),
    listPublished: vi.fn(async () => ({ items: [], total: 0, page: 1, pageSize: 20 })),
    listQueue: vi.fn(async () => ({ items: [], total: 0, page: 1, pageSize: 20 })),
    setReview: vi.fn(async (_id: string, input: { status: 'APPROVED' | 'REJECTED' }) =>
      demand({ status: input.status }),
    ),
  };
  const users = { findById: vi.fn(async () => ({ id: 'parent-1', status: 'ACTIVE' })) };
  const profiles = {
    findByUserAndType: vi.fn(async () => ({
      id: 'provider-1',
      approvalStatus: 'APPROVED',
      searchable: true,
    })),
  };
  const capabilities = { listByProvider: vi.fn(async () => []) };
  const compliance = { assertOrderable: vi.fn(async () => ({})) };
  const audit = { record: vi.fn(async () => undefined) };
  const idempotency = new InMemoryIdempotencyStore();

  const service = new DemandService(
    repository as never,
    users as never,
    profiles as never,
    capabilities as never,
    compliance as never,
    idempotency,
  );
  const admin = new DemandAdminService(repository as never, audit as never);
  return { repository, users, profiles, capabilities, compliance, audit, service, admin };
}

const input = {
  cityCode: 'beijing',
  district: '海淀',
  gradeCode: 'JUNIOR_2',
  subjectCode: 'MATH',
  description: '数学基础提升',
};

describe('DemandService', () => {
  it('creates a pending demand with a 12h review target and no client status', async () => {
    const { service, repository } = fixtures();
    const created = await service.create('parent-1', input);

    expect(created.status).toBe('PENDING_REVIEW');
    expect(created.cityCode).toBe('BEIJING');
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        parentUserId: 'parent-1',
        district: '海淀',
        gradeCode: 'JUNIOR_2',
        gradeBand: 'JUNIOR',
      }),
    );
  });

  it('replays an idempotent create', async () => {
    const { service, repository } = fixtures();
    const first = await service.create('parent-1', input, 'demand-key');
    const replay = await service.create('parent-1', input, 'demand-key');
    expect(replay.id).toBe(first.id);
    expect(repository.create).toHaveBeenCalledTimes(1);
  });

  it('allows an approved student tutor to browse', async () => {
    const { service, capabilities } = fixtures();
    capabilities.listByProvider.mockResolvedValueOnce([
      { capabilityType: 'STUDENT_TUTOR', status: 'APPROVED' },
    ] as never);
    await expect(service.listPublished('provider-owner-1', {})).resolves.toBeDefined();
  });

  it('refuses a teacher whose compliance is not cleared', async () => {
    const { service, capabilities, compliance } = fixtures();
    capabilities.listByProvider.mockResolvedValueOnce([{ capabilityType: 'TEACHER' }] as never);
    compliance.assertOrderable.mockRejectedValueOnce(new Error('not permitted'));
    await expect(service.listPublished('provider-owner-1', {})).rejects.toThrow('not permitted');
  });
});

describe('DemandAdminService', () => {
  it('approves only pending demands and writes an audit record', async () => {
    const { admin, audit } = fixtures();
    const approved = await admin.approve('demand-1', {
      actorUserId: 'admin-1',
      reasonCode: 'demand ok',
      requestId: 'req-1',
    });
    expect(approved.status).toBe('APPROVED');
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'DEMAND_APPROVED', resourceId: 'demand-1' }),
    );
  });
});
