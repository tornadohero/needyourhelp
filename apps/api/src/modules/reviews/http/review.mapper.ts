import type {
  ProviderReviewListResponse,
  ReviewListResponse,
  ReviewResponse,
} from '@mentor/api-contracts';

import type { Review } from '../domain/review.model';

/**
 * Response mappers for reviews.
 *
 * Allowlists, never ORM serialization (`AGENTS.md` §10): a review response
 * carries the order, the two parties, the rating and the text — and never the
 * child profile behind the order (`specs/10-privacy-and-minors.md`).
 */
export function toReviewResponse(review: Review): ReviewResponse {
  return {
    id: review.id,
    orderId: review.orderId,
    reviewerUserId: review.reviewerUserId,
    revieweeUserId: review.revieweeUserId,
    rating: review.rating,
    content: review.status === 'PUBLISHED' ? review.content : null,
    status: review.status,
    createdAt: review.createdAt.toISOString(),
    updatedAt: review.updatedAt.toISOString(),
  };
}

/**
 * A public review still needs to feel like it came from a person, but a stable
 * user id is personal data: only the first and last four characters survive.
 * The authenticated order endpoint keeps the full ids for the two parties.
 */
export function maskUserId(userId: string): string {
  if (userId.length <= 8) {
    return '****';
  }
  return `${userId.slice(0, 4)}****${userId.slice(-4)}`;
}

function toPublicReviewResponse(review: Review): ReviewResponse {
  const response = toReviewResponse(review);
  return {
    ...response,
    reviewerUserId: maskUserId(response.reviewerUserId),
    revieweeUserId: maskUserId(response.revieweeUserId),
  };
}

export function toReviewListResponse(result: {
  items: Review[];
  total: number;
}): ReviewListResponse {
  return { items: result.items.map(toReviewResponse), total: result.total };
}

export function toProviderReviewListResponse(result: {
  items: Review[];
  total: number;
  page: number;
  pageSize: number;
}): ProviderReviewListResponse {
  return {
    items: result.items.map(toPublicReviewResponse),
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
  };
}
