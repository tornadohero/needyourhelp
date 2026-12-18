import { Inject, Injectable } from '@nestjs/common';

import { IDEMPOTENCY_STORE } from '../../../common/idempotency/idempotency.store';
import type { IdempotencyStore } from '../../../common/idempotency/idempotency.store';
import { TeacherComplianceService } from '../../compliance/application/teacher-compliance.service';
import { USER_REPOSITORY } from '../../identity/domain/user.repository';
import type { UserRepository } from '../../identity/domain/user.repository';
import { PROVIDER_CAPABILITY_REPOSITORY } from '../../provider/domain/provider-capability.repository';
import type { ProviderCapabilityRepository } from '../../provider/domain/provider-capability.repository';
import { PROVIDER_PROFILE_REPOSITORY } from '../../provider/domain/provider-profile.repository';
import type { ProviderProfileRepository } from '../../provider/domain/provider-profile.repository';
import {
  assertCreateInput,
  assertPage,
  assertPageSize,
  DEFAULT_PAGE_SIZE,
  gradeBandFor,
  isGradeBand,
  isGradeCode,
  reviewDueAt,
} from '../domain/demand-policy';
import { DEMAND_REPOSITORY } from '../domain/demand.repository';
import type { DemandRepository } from '../domain/demand.repository';
import type { DemandGradeBand, DemandPage, TutoringDemand } from '../domain/demand.model';
import { demandForbidden, demandInvalidRequest } from '../domain/demand.errors';

export interface CreateDemandCommand {
  cityCode: string;
  district: string;
  gradeCode: string;
  subjectCode: string;
  description: string;
}

export interface DemandQuery {
  cityCode?: string;
  gradeBand?: string;
  subjectCode?: string;
  page?: number;
  pageSize?: number;
}

/** Normalised query shared by the author and provider lists. */
function normaliseQuery(query: DemandQuery) {
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
  assertPage(page);
  assertPageSize(pageSize);
  const grade = query.gradeBand?.trim().toUpperCase() ?? '';
  if (grade.length > 0 && !isGradeBand(grade)) {
    throw demandInvalidRequest('年级范围不合法。');
  }
  return {
    page,
    pageSize,
    cityCode: query.cityCode?.trim().toUpperCase() ?? '',
    gradeBand: (grade || undefined) as DemandGradeBand | undefined,
    subjectCode: query.subjectCode?.trim().toUpperCase() ?? '',
  };
}

/**
 * Parent-authored tutoring demands (`specs/02` §TutoringDemand).
 *
 * A create is idempotent, and the author can never set status, review fields or
 * someone else's user id. Provider reads are gated by server-owned capability
 * state, not by a client-supplied role.
 */
@Injectable()
export class DemandService {
  constructor(
    @Inject(DEMAND_REPOSITORY) private readonly demands: DemandRepository,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(PROVIDER_PROFILE_REPOSITORY) private readonly profiles: ProviderProfileRepository,
    @Inject(PROVIDER_CAPABILITY_REPOSITORY)
    private readonly capabilities: ProviderCapabilityRepository,
    @Inject(TeacherComplianceService) private readonly compliance: TeacherComplianceService,
    @Inject(IDEMPOTENCY_STORE) private readonly idempotency: IdempotencyStore,
  ) {}

  async create(
    parentUserId: string,
    command: CreateDemandCommand,
    idempotencyKey?: string,
  ): Promise<TutoringDemand> {
    assertCreateInput(command);
    const gradeCode = command.gradeCode.trim().toUpperCase();
    if (!isGradeCode(gradeCode)) {
      throw demandInvalidRequest('年级不合法。');
    }
    const user = await this.users.findById(parentUserId);
    if (user === null || user.status !== 'ACTIVE') {
      throw demandForbidden('当前账号不能发布需求。');
    }

    const input = {
      parentUserId,
      cityCode: command.cityCode.trim().toUpperCase(),
      district: command.district.trim(),
      gradeBand: gradeBandFor(gradeCode),
      gradeCode,
      subjectCode: command.subjectCode.trim().toUpperCase(),
      description: command.description.trim(),
      reviewDueAt: reviewDueAt(),
    };
    const fingerprint = JSON.stringify({
      parent: parentUserId,
      city: input.cityCode,
      district: input.district,
      grade: input.gradeCode,
      subject: input.subjectCode,
      description: input.description,
    });

    const work = async (): Promise<TutoringDemand> => this.demands.create(input);
    if (idempotencyKey === undefined || idempotencyKey.trim() === '') {
      return work();
    }
    const result = await this.idempotency.runOnce(
      { scope: 'demands.create', key: idempotencyKey, fingerprint },
      work,
    );
    return result.result;
  }

  async listMine(parentUserId: string, query: DemandQuery): Promise<DemandPage> {
    return this.demands.listMine(parentUserId, normaliseQuery(query));
  }

  /**
   * Published demands for an eligible provider.
   *
   * Student tutors need an approved tutoring provider and capability; teachers
   * additionally pass the existing orderability gate, so an identity or diploma
   * on its own never opens this list (`specs/07`, `AGENTS.md` §7).
   */
  async listPublished(userId: string, query: DemandQuery): Promise<DemandPage> {
    const normalised = normaliseQuery(query);
    await this.assertProviderCanBrowse(userId, normalised);
    return this.demands.listPublished(normalised);
  }

  private async assertProviderCanBrowse(
    userId: string,
    query: ReturnType<typeof normaliseQuery>,
  ): Promise<void> {
    const profile = await this.profiles.findByUserAndType(userId, 'TUTORING');
    if (profile === null || profile.approvalStatus !== 'APPROVED' || !profile.searchable) {
      throw demandForbidden('只有已审核通过的导师可以查看家教需求。');
    }

    const capabilities = await this.capabilities.listByProvider(profile.id);
    const student = capabilities.find(
      (capability) =>
        capability.capabilityType === 'STUDENT_TUTOR' && capability.status === 'APPROVED',
    );
    if (student !== undefined) {
      return;
    }

    const teacher = capabilities.find((capability) => capability.capabilityType === 'TEACHER');
    if (teacher === undefined) {
      throw demandForbidden('当前账号没有可查看家教需求的服务能力。');
    }
    await this.compliance.assertOrderable(profile.id, 'TEACHER', {
      subjectCodes: query.subjectCode ? [query.subjectCode] : [],
      cityCode: query.cityCode || null,
    });
  }
}
