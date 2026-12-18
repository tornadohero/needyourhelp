import { describe, expect, it } from 'vitest';

import { ApiClient } from '../core/http';
import type { Transport, TransportRequest } from '../core/http';
import { MemoryTokenStore, SessionManager } from '../core/session';
import { createDemand, listMyDemands, listPublishedDemands } from './demand';

type Answer = { status: number; body: unknown };

function harness(answers: Answer[] = []) {
  const calls: TransportRequest[] = [];
  const queue = [...answers];
  const transport: Transport = async (request) => {
    calls.push(request);
    const next = queue.shift();
    if (!next) {
      throw new Error('no answer queued');
    }
    return next;
  };
  const client = new ApiClient({ origin: 'https://api.example.com', transport });
  const store = new MemoryTokenStore();
  store.set({ accessToken: 'token', refreshToken: 'refresh' });
  const session = new SessionManager({ client, store });
  return { context: { client, session }, calls };
}

const demand = {
  id: 'demand-1',
  cityCode: 'BEIJING',
  district: '海淀',
  gradeBand: 'JUNIOR',
  gradeCode: 'JUNIOR_2',
  subjectCode: 'MATH',
  description: '数学基础提升',
  status: 'PENDING_REVIEW',
  reviewDueAt: '2026-12-18T12:00:00.000Z',
  reviewReasonCode: null,
  reviewedAt: null,
  createdAt: '2026-12-18T00:00:00.000Z',
};

const body = {
  cityCode: 'BEIJING',
  district: '海淀',
  gradeBand: 'JUNIOR',
  gradeCode: 'JUNIOR_2',
  subjectCode: 'MATH',
  description: '数学基础提升',
};

describe('demand service', () => {
  it('posts a create with an idempotency key', async () => {
    const { context, calls } = harness([{ status: 201, body: { data: demand } }]);
    const result = await createDemand(context, body, 'demand-key');
    expect(result.id).toBe('demand-1');
    expect(calls[0]?.url).toBe('https://api.example.com/api/v1/demands');
    expect(calls[0]?.headers['Idempotency-Key']).toBe('demand-key');
  });

  it('reads my demands and published demands from different routes', async () => {
    const list = { data: { items: [], total: 0, page: 1, pageSize: 20 } };
    const { context, calls } = harness([
      { status: 200, body: list },
      { status: 200, body: list },
    ]);

    await listMyDemands(context, { page: 1 });
    await listPublishedDemands(context, { subjectCode: 'MATH' });

    expect(calls[0]?.url).toBe('https://api.example.com/api/v1/demands/mine?page=1');
    expect(calls[1]?.url).toBe('https://api.example.com/api/v1/demands?subjectCode=MATH');
  });
});
