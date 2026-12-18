import { HttpException } from '@nestjs/common';

import { IdempotencyConflictError } from '../../../common/idempotency/idempotency.store';
import { ComplianceDomainError } from '../../compliance/domain/compliance.errors';
import { DemandDomainError } from '../domain/demand.errors';

export function throwAsHttpError(error: unknown): never {
  if (error instanceof DemandDomainError || error instanceof ComplianceDomainError) {
    throw new HttpException({ code: error.code, message: error.message }, error.status);
  }
  if (error instanceof IdempotencyConflictError) {
    throw new HttpException({ code: 'IDEMPOTENCY_CONFLICT', message: error.message }, 409);
  }
  throw error;
}

export async function translate<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    throwAsHttpError(error);
  }
}
