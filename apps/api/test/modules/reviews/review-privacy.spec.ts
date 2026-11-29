import { describe, expect, it } from 'vitest';

import type { Review } from '../../../src/modules/reviews/domain/review.model';
import {
  maskUserId,
  toProviderReviewListResponse,
  toReviewResponse,
} from '../../../src/modules/reviews/http/review.mapper';

const REVIEWER = '7dbff049-1dd1-4189-89b7-d2d7d69af28a';
const REVIEWEE = '11112222-3333-4444-5555-666677778888';

function review(): Review {
  return {
    id: 'review-1',
    orderId: 'order-1',
    reviewerUserId: REVIEWER,
    revieweeUserId: REVIEWEE,
    rating: 5,
    content: '讲得很清楚',
    status: 'PUBLISHED',
    createdAt: new Date('2026-02-01T00:00:00.000Z'),
    updatedAt: new Date('2026-02-01T00:00:00.000Z'),
  };
}

describe('review privacy', () => {
  it('masks a stable id but keeps enough of it to look real', () => {
    expect(maskUserId(REVIEWER)).toBe('7dbf****f28a');
    expect(maskUserId('short')).toBe('****');
    expect(maskUserId('12345678')).toBe('****');
  });

  it('masks both parties on the public provider page', () => {
    const page = toProviderReviewListResponse({
      items: [review()],
      total: 1,
      page: 1,
      pageSize: 20,
    });
    expect(page.items[0]).toMatchObject({
      reviewerUserId: '7dbf****f28a',
      revieweeUserId: '1111****8888',
      content: '讲得很清楚',
    });
    expect(JSON.stringify(page)).not.toContain(REVIEWER);
    expect(JSON.stringify(page)).not.toContain(REVIEWEE);
  });

  it('keeps full ids for the order-scoped response the two parties see', () => {
    expect(toReviewResponse(review())).toMatchObject({
      reviewerUserId: REVIEWER,
      revieweeUserId: REVIEWEE,
    });
  });
});
