import { Inject, Injectable } from '@nestjs/common';

import { AUDIT_LOG_REPOSITORY } from '../../audit/domain/audit-log.repository';
import type { AuditLogRepository } from '../../audit/domain/audit-log.repository';
import { AUDIT_ACTIONS } from '../../audit/domain/audit-log.model';
import {
  assertPage,
  assertPageSize,
  canReview,
  DEFAULT_PAGE_SIZE,
  requireReasonCode,
} from '../domain/demand-policy';
import { DEMAND_REPOSITORY } from '../domain/demand.repository';
import type { DemandRepository } from '../domain/demand.repository';
import type { AdminDemandPage, DemandStatus, TutoringDemand } from '../domain/demand.model';
import { demandInvalidState, demandNotFound } from '../domain/demand.errors';

export interface DemandDecisionContext {
  actorUserId: string;
  reasonCode: string;
  notes?: string | null;
  requestId: string;
  ipHash?: string | null;
}

/** Admin review writes audited state commands, never a status PATCH. */
@Injectable()
export class DemandAdminService {
  constructor(
    @Inject(DEMAND_REPOSITORY) private readonly demands: DemandRepository,
    @Inject(AUDIT_LOG_REPOSITORY) private readonly audit: AuditLogRepository,
  ) {}

  async listQueue(query: {
    status?: string;
    page?: number;
    pageSize?: number;
  }): Promise<AdminDemandPage> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
    assertPage(page);
    assertPageSize(pageSize);
    const status =
      query.status === 'PENDING_REVIEW' ||
      query.status === 'APPROVED' ||
      query.status === 'REJECTED'
        ? query.status
        : undefined;
    return this.demands.listQueue({ page, pageSize, status });
  }

  async approve(id: string, context: DemandDecisionContext): Promise<TutoringDemand> {
    return this.decide(id, 'APPROVED', context, AUDIT_ACTIONS.demandApproved);
  }

  async reject(id: string, context: DemandDecisionContext): Promise<TutoringDemand> {
    return this.decide(id, 'REJECTED', context, AUDIT_ACTIONS.demandRejected);
  }

  private async decide(
    id: string,
    target: Extract<DemandStatus, 'APPROVED' | 'REJECTED'>,
    context: DemandDecisionContext,
    action: string,
  ): Promise<TutoringDemand> {
    const reasonCode = requireReasonCode(context.reasonCode);
    const before = await this.demands.findById(id);
    if (before === null) {
      throw demandNotFound();
    }
    if (!canReview(before.status)) {
      throw demandInvalidState();
    }

    const after = await this.demands.setReview(id, {
      status: target,
      reasonCode,
      note: context.notes?.trim() || null,
      reviewedAt: new Date(),
    });
    await this.audit.record({
      actorUserId: context.actorUserId,
      actorType: 'ADMIN',
      action,
      resourceType: 'TUTORING_DEMAND',
      resourceId: id,
      beforeJson: { status: before.status },
      afterJson: { status: after.status, reasonCode },
      requestId: context.requestId,
      ipHash: context.ipHash ?? null,
    });
    return after;
  }
}
