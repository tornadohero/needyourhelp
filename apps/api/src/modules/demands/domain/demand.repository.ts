import type {
  AdminDemandPage,
  CreateDemandInput,
  DemandPage,
  DemandQuery,
  DemandStatus,
  TutoringDemand,
} from './demand.model';

export const DEMAND_REPOSITORY = 'DEMAND_REPOSITORY';

/**
 * Persistence port for the demand aggregate.
 *
 * There is no client-driven status write: review is a command whose transition
 * was checked in the domain (`specs/05`, `specs/12`).
 */
export interface DemandRepository {
  create(input: CreateDemandInput): Promise<TutoringDemand>;

  findById(id: string): Promise<TutoringDemand | null>;

  listMine(userId: string, query: DemandQuery): Promise<DemandPage>;

  /** Only `APPROVED` rows, for authorised providers. */
  listPublished(query: DemandQuery): Promise<DemandPage>;

  listQueue(query: DemandQuery & { status?: DemandStatus }): Promise<AdminDemandPage>;

  setReview(
    id: string,
    input: {
      status: Extract<DemandStatus, 'APPROVED' | 'REJECTED'>;
      reasonCode: string;
      note: string | null;
      reviewedAt: Date;
    },
  ): Promise<TutoringDemand>;
}
