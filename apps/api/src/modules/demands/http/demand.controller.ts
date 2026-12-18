import { Body, Controller, Get, Headers, Inject, Post, Query, UseGuards } from '@nestjs/common';
import { IDEMPOTENCY_HEADER } from '@mentor/api-contracts';
import type {
  DemandListResponse,
  DemandResponse,
  PublishedDemandListResponse,
} from '@mentor/api-contracts';

import { JwtAuthGuard } from '../../auth/http/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/http/guards/roles.guard';
import { Roles } from '../../auth/http/decorators/roles.decorator';
import { CurrentUser } from '../../auth/http/decorators/current-user.decorator';
import type { AuthPrincipal } from '../../auth/domain/auth-session.model';
import { DemandService } from '../application/demand.service';
import {
  toDemandListResponse,
  toDemandResponse,
  toPublishedDemandListResponse,
} from './demand.mapper';
import { translate } from './demand-error-translator';
// Value import on purpose: ValidationPipe needs the DTO class at runtime.
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateDemandDto, DemandListQueryDto } from './dto/demand.dto';

/** Parent create/own-list and provider published-list routes (`specs/05`). */
@Controller('demands')
@UseGuards(JwtAuthGuard)
export class DemandController {
  constructor(@Inject(DemandService) private readonly demands: DemandService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('PARENT')
  async create(
    @CurrentUser() principal: AuthPrincipal,
    @Body() body: CreateDemandDto,
    @Headers(IDEMPOTENCY_HEADER.toLowerCase()) idempotencyKey?: string,
  ): Promise<DemandResponse> {
    return translate(async () =>
      toDemandResponse(
        await this.demands.create(
          principal.userId,
          {
            cityCode: body.cityCode,
            district: body.district,
            gradeCode: body.gradeCode,
            subjectCode: body.subjectCode,
            description: body.description,
          },
          idempotencyKey,
        ),
      ),
    );
  }

  @Get('mine')
  @UseGuards(RolesGuard)
  @Roles('PARENT')
  async mine(
    @CurrentUser() principal: AuthPrincipal,
    @Query() query: DemandListQueryDto,
  ): Promise<DemandListResponse> {
    return translate(async () =>
      toDemandListResponse(
        await this.demands.listMine(principal.userId, {
          cityCode: query.cityCode,
          gradeBand: query.gradeBand,
          subjectCode: query.subjectCode,
          page: query.page,
          pageSize: query.pageSize,
        }),
      ),
    );
  }

  @Get()
  async published(
    @Query() query: DemandListQueryDto,
    @CurrentUser() principal: AuthPrincipal,
  ): Promise<PublishedDemandListResponse> {
    return translate(async () =>
      toPublishedDemandListResponse(
        await this.demands.listPublished(principal.userId, {
          cityCode: query.cityCode,
          gradeBand: query.gradeBand,
          subjectCode: query.subjectCode,
          page: query.page,
          pageSize: query.pageSize,
        }),
      ),
    );
  }
}
