import { Module } from '@nestjs/common';

import { InMemoryIdempotencyStore } from '../../common/idempotency/in-memory-idempotency.store';
import { IDEMPOTENCY_STORE } from '../../common/idempotency/idempotency.store';
import { AuditModule } from '../audit/audit.module';
import { AuthModule } from '../auth/auth.module';
import { ComplianceModule } from '../compliance/compliance.module';
import { IdentityModule } from '../identity/identity.module';
import { ProviderModule } from '../provider/provider.module';
import { DemandAdminService } from './application/demand-admin.service';
import { DemandService } from './application/demand.service';
import { DEMAND_REPOSITORY } from './domain/demand.repository';
import { AdminDemandController } from './http/admin-demand.controller';
import { DemandController } from './http/demand.controller';
import { PrismaDemandRepository } from './infrastructure/prisma-demand.repository';

/**
 * Tutoring demand context (`specs/02` §TutoringDemand).
 *
 * It borrows identity, provider capability and teacher compliance gates instead
 * of duplicating them. The review commands are audited through the audit module.
 */
@Module({
  imports: [AuditModule, AuthModule, IdentityModule, ProviderModule, ComplianceModule],
  controllers: [DemandController, AdminDemandController],
  providers: [
    DemandService,
    DemandAdminService,
    { provide: DEMAND_REPOSITORY, useClass: PrismaDemandRepository },
    { provide: IDEMPOTENCY_STORE, useClass: InMemoryIdempotencyStore },
  ],
  exports: [DemandService, DemandAdminService],
})
export class DemandsModule {}
