import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import {
  DEMAND_DESCRIPTION_MAX,
  DEMAND_GRADE_BANDS,
  DEMAND_GRADE_CODES,
  DEMAND_STATUSES,
} from '@mentor/api-contracts';

import {
  MAX_CITY_CODE_LENGTH,
  MAX_DISTRICT_LENGTH,
  MAX_PAGE_SIZE,
  MAX_SUBJECT_CODE_LENGTH,
} from '../../domain/demand-policy';

/** `POST /demands`: status, parent id and review fields are never accepted. */
export class CreateDemandDto {
  @IsString()
  @MinLength(1)
  @MaxLength(MAX_CITY_CODE_LENGTH)
  readonly cityCode!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(MAX_DISTRICT_LENGTH)
  readonly district!: string;

  @IsIn([...DEMAND_GRADE_CODES])
  readonly gradeCode!: string;

  @IsString()
  @MaxLength(MAX_SUBJECT_CODE_LENGTH)
  @Matches(/^[A-Z][A-Z0-9_]*$/)
  readonly subjectCode!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(DEMAND_DESCRIPTION_MAX)
  readonly description!: string;
}

/** `GET /demands` and `GET /demands/mine`. */
export class DemandListQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(MAX_CITY_CODE_LENGTH)
  readonly cityCode?: string;

  @IsOptional()
  @IsIn([...DEMAND_GRADE_BANDS])
  readonly gradeBand?: string;

  @IsOptional()
  @IsString()
  @MaxLength(MAX_SUBJECT_CODE_LENGTH)
  readonly subjectCode?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  readonly page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_SIZE)
  readonly pageSize?: number;
}

/** `GET /admin/demands`. */
export class AdminDemandQueueQueryDto extends DemandListQueryDto {
  @IsOptional()
  @IsIn([...DEMAND_STATUSES])
  readonly status?: string;
}

/** Admin decisions require a reason code; notes stay internal. */
export class DemandDecisionDto {
  @IsString()
  @MinLength(2)
  @MaxLength(64)
  @Matches(/^[A-Za-z0-9_ -]+$/)
  readonly reasonCode!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  readonly notes?: string;
}
