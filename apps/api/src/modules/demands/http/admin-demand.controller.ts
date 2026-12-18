import type { Request } from 'express';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AdminDemandListResponse, DemandResponse } from '@mentor/api-contracts';

import { JwtAuthGuard } from '../../auth/http/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/http/guards/roles.guard';
import { Roles } from '../../auth/http/decorators/roles.decorator';
import { CurrentUser } from '../../auth/http/decorators/current-user.decorator';
import type { AuthPrincipal } from '../../auth/domain/auth-session.model';
import { getRequestId } from '../../../common/http/request-context';
import { hashRequestIp } from '../../../common/http/request-ip';
import { DemandAdminService } from '../application/demand-admin.service';
import { toAdminDemandListResponse, toDemandResponse } from './demand.mapper';
import { translate } from './demand-error-translator';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { AdminDemandQueueQueryDto, DemandDecisionDto } from './dto/demand.dto';

/** Admin demand queue and audited decisions (`specs/12`). */
@Controller('admin/demands')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'OPS')
export class AdminDemandController {
  constructor(@Inject(DemandAdminService) private readonly admin: DemandAdminService) {}

  @Get()
  async queue(@Query() query: AdminDemandQueueQueryDto): Promise<AdminDemandListResponse> {
    return translate(async () =>
      toAdminDemandListResponse(
        await this.admin.listQueue({
          status: query.status,
          page: query.page,
          pageSize: query.pageSize,
        }),
      ),
    );
  }

  @Post(':id/approve')
  @HttpCode(200)
  async approve(
    @CurrentUser() principal: AuthPrincipal,
    @Param('id') id: string,
    @Body() body: DemandDecisionDto,
    @Req() request: Request,
  ): Promise<DemandResponse> {
    return translate(async () =>
      toDemandResponse(
        await this.admin.approve(id, {
          actorUserId: principal.userId,
          reasonCode: body.reasonCode,
          notes: body.notes ?? null,
          requestId: getRequestId(request),
          ipHash: hashRequestIp(request),
        }),
      ),
    );
  }

  @Post(':id/reject')
  @HttpCode(200)
  async reject(
    @CurrentUser() principal: AuthPrincipal,
    @Param('id') id: string,
    @Body() body: DemandDecisionDto,
    @Req() request: Request,
  ): Promise<DemandResponse> {
    return translate(async () =>
      toDemandResponse(
        await this.admin.reject(id, {
          actorUserId: principal.userId,
          reasonCode: body.reasonCode,
          notes: body.notes ?? null,
          requestId: getRequestId(request),
          ipHash: hashRequestIp(request),
        }),
      ),
    );
  }
}
