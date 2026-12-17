import { describe, expect, it } from 'vitest';

import { ApiClient } from '../core/http';
import type { Transport, TransportRequest } from '../core/http';
import { MemoryTokenStore, SessionManager } from '../core/session';
import { loadFeaturedServices } from './home';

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
  const session = new SessionManager({ client, store });

  return { context: { client, session }, calls };
}

const PROVIDER = {
  id: 'provider-1',
  providerType: 'TUTORING',
  publicName: '李同学',
  headline: '数学辅导',
  bio: null,
  avatarAssetId: null,
  cityCode: 'BEIJING',
  serviceMode: 'ONLINE',
  ratingAvg: 4.5,
  ratingCount: 3,
  completedOrderCount: 7,
  capabilities: [{ capabilityType: 'STUDENT_TUTOR', verificationLevel: 'FULL' }],
  createdAt: '2026-01-01T00:00:00.000Z',
  minPriceMinor: 20_000,
};

const SERVICE = {
  id: 'service-1',
  providerId: 'provider-1',
  domain: 'TUTORING',
  title: '数学一对一',
  description: '高一数学基础提升',
  durationMinutes: 60,
  priceMinor: 20_000,
  currency: 'CNY',
  deliveryMode: 'ONLINE',
  status: 'PUBLISHED',
  terms: [],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function searchPage(services: unknown[]): Answer {
  return {
    status: 200,
    body: {
      data: {
        items: services.length > 0 ? [PROVIDER] : [],
        total: services.length,
        page: 1,
        pageSize: 3,
      },
    },
  };
}

describe('loadFeaturedServices', () => {
  it('shows published services from student tutors only', async () => {
    const { context, calls } = harness([
      searchPage([SERVICE]),
      { status: 200, body: { data: { ...PROVIDER, services: [SERVICE] } } },
    ]);

    const rows = await loadFeaturedServices(context);

    expect(rows).toEqual([
      {
        id: 'service-1',
        providerId: 'provider-1',
        providerName: '李同学',
        title: '数学一对一',
        description: '高一数学基础提升',
        durationText: '1 小时',
        priceText: '¥200.00',
        deliveryText: '线上授课',
      },
    ]);
    expect(calls[0]?.url).toContain('providerType=STUDENT_TUTOR');
    expect(calls[0]?.url).toContain('pageSize=3');
    expect(calls[1]?.url).toContain('/providers/provider-1');
  });

  it('drops a tutor with no published service instead of inventing one', async () => {
    const { context } = harness([
      searchPage([SERVICE]),
      { status: 200, body: { data: { ...PROVIDER, services: [] } } },
    ]);

    await expect(loadFeaturedServices(context)).resolves.toEqual([]);
  });
});
