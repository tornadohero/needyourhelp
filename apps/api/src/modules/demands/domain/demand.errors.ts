import type { ErrorCode } from '@mentor/api-contracts';

/** Domain failures stay free of NestJS imports (`AGENTS.md` §6). */
export class DemandDomainError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'DemandDomainError';
  }
}

export function demandNotFound(message = 'Demand not found.'): DemandDomainError {
  return new DemandDomainError('NOT_FOUND', 404, message);
}

export function demandForbidden(message = 'Not permitted.'): DemandDomainError {
  return new DemandDomainError('FORBIDDEN', 403, message);
}

export function demandInvalidRequest(message: string): DemandDomainError {
  return new DemandDomainError('VALIDATION_ERROR', 400, message);
}

export function demandInvalidState(
  message = 'Demand cannot be reviewed in its current state.',
): DemandDomainError {
  return new DemandDomainError('VALIDATION_ERROR', 409, message);
}
