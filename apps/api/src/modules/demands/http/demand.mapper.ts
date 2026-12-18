import type {
  AdminDemandListResponse,
  AdminDemandResponse,
  DemandListResponse,
  DemandResponse,
  PublishedDemandListResponse,
  PublishedDemandResponse,
} from '@mentor/api-contracts';

import type { AdminDemandRow, DemandPage, TutoringDemand } from '../domain/demand.model';

export function toDemandResponse(demand: TutoringDemand): DemandResponse {
  return {
    id: demand.id,
    cityCode: demand.cityCode,
    district: demand.district,
    gradeBand: demand.gradeBand,
    gradeCode: demand.gradeCode,
    subjectCode: demand.subjectCode,
    description: demand.description,
    status: demand.status,
    reviewDueAt: demand.reviewDueAt.toISOString(),
    reviewReasonCode: demand.reviewReasonCode,
    reviewedAt: demand.reviewedAt?.toISOString() ?? null,
    createdAt: demand.createdAt.toISOString(),
  };
}

export function toDemandListResponse(page: DemandPage): DemandListResponse {
  return {
    items: page.items.map(toDemandResponse),
    total: page.total,
    page: page.page,
    pageSize: page.pageSize,
  };
}

export function toPublishedDemandResponse(demand: TutoringDemand): PublishedDemandResponse {
  return {
    id: demand.id,
    cityCode: demand.cityCode,
    district: demand.district,
    gradeBand: demand.gradeBand,
    gradeCode: demand.gradeCode,
    subjectCode: demand.subjectCode,
    description: demand.description,
    createdAt: demand.createdAt.toISOString(),
  };
}

export function toPublishedDemandListResponse(page: DemandPage): PublishedDemandListResponse {
  return {
    items: page.items.map(toPublishedDemandResponse),
    total: page.total,
    page: page.page,
    pageSize: page.pageSize,
  };
}

export function toAdminDemandResponse(row: AdminDemandRow): AdminDemandResponse {
  return {
    ...toDemandResponse(row),
    parentDisplayName: row.parentDisplayName,
    reviewNote: row.reviewNote,
    deletedAt: row.deletedAt?.toISOString() ?? null,
  };
}

export function toAdminDemandListResponse(page: {
  items: AdminDemandRow[];
  total: number;
  page: number;
  pageSize: number;
}): AdminDemandListResponse {
  return {
    items: page.items.map(toAdminDemandResponse),
    total: page.total,
    page: page.page,
    pageSize: page.pageSize,
  };
}
