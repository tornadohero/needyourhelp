import type {
  DemandListResponse,
  DemandResponse,
  PublishedDemandListResponse,
} from '@mentor/api-contracts';

import type { MentorContext } from '../app-context';
import type { CreateDemandBody } from '../core/demand-form';
import { ROUTES, queryString } from '../core/routes';

export interface DemandQuery {
  cityCode?: string;
  gradeBand?: string;
  subjectCode?: string;
  page?: number;
  pageSize?: number;
}

/** Parent create: the key makes a double submit safe (`AGENTS.md` §8). */
export function createDemand(
  context: MentorContext,
  body: CreateDemandBody,
  idempotencyKey: string,
): Promise<DemandResponse> {
  return context.session.withSession((accessToken) =>
    context.client.post<DemandResponse>(ROUTES.demands, {
      accessToken,
      body,
      idempotencyKey,
    }),
  );
}

/** The author's own demands, including private review state. */
export function listMyDemands(
  context: MentorContext,
  query: DemandQuery = {},
): Promise<DemandListResponse> {
  return context.session.withSession((accessToken) =>
    context.client.get<DemandListResponse>(`${ROUTES.demandMine}${queryString({ ...query })}`, {
      accessToken,
    }),
  );
}

/**
 * Published demands. The server refuses this call unless the caller holds an
 * eligible provider capability; the client never decides visibility.
 */
export function listPublishedDemands(
  context: MentorContext,
  query: DemandQuery = {},
): Promise<PublishedDemandListResponse> {
  return context.session.withSession((accessToken) =>
    context.client.get<PublishedDemandListResponse>(
      `${ROUTES.demands}${queryString({ ...query })}`,
      {
        accessToken,
      },
    ),
  );
}
