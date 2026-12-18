import type { DemandResponse, PublishedDemandResponse } from '@mentor/api-contracts';

import { gradeLabel, subjectLabel } from './demand-form';

const STATUS_TEXTS: Record<string, string> = {
  PENDING_REVIEW: '审核中（预计 12 小时内告知结果）',
  APPROVED: '已发布',
  REJECTED: '未通过',
};

export interface DemandRowView {
  id: string;
  title: string;
  description: string;
  statusText: string;
  status: string;
  reviewNote: string;
  createdAt: string;
}

export function describeMyDemand(demand: DemandResponse): DemandRowView {
  const rejected = demand.status === 'REJECTED' && demand.reviewReasonCode !== null;
  return {
    id: demand.id,
    title: `${demand.cityCode} · ${demand.district} · ${gradeLabel(demand.gradeCode)} · ${subjectLabel(
      demand.subjectCode,
    )}`,
    description: demand.description,
    statusText: STATUS_TEXTS[demand.status] ?? demand.status,
    status: demand.status,
    reviewNote: rejected ? `原因代码：${demand.reviewReasonCode}` : '',
    createdAt: demand.createdAt,
  };
}

export interface PublishedDemandRowView {
  id: string;
  title: string;
  description: string;
  createdAt: string;
}

export function describePublishedDemand(demand: PublishedDemandResponse): PublishedDemandRowView {
  return {
    id: demand.id,
    title: `${demand.cityCode} · ${demand.district} · ${gradeLabel(demand.gradeCode)} · ${subjectLabel(
      demand.subjectCode,
    )}`,
    description: demand.description,
    createdAt: demand.createdAt,
  };
}
