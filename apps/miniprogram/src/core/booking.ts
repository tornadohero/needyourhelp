/**
 * Booking draft (T031, simplified) — `specs/11` §Parent pages: Create booking.
 *
 * The customer decides **one** thing here: which service. The time is not a
 * choice any more: the server picks the provider's next open whole slot that
 * fits the service (`AvailabilityService.claimNext`), so the client cannot ask
 * for a window the provider never published (T011). There is no child picker
 * either: a booking is for the account unless a later spec says otherwise.
 *
 * The request carries no money — the server derives every amount
 * (`specs/05` §Orders: "Server derives price").
 */

/** Mirrors the server's `MAX_NOTE_LENGTH` (`apps/api` order policy). */
export const NOTE_MAX_LENGTH = 500;

export interface BookingDraft {
  providerId: string;
  serviceId: string | null;
  note: string;
}

export function newBookingDraft(providerId: string): BookingDraft {
  return { providerId, serviceId: null, note: '' };
}

export function withService(draft: BookingDraft, serviceId: string | null): BookingDraft {
  return { ...draft, serviceId };
}

/**
 * The note is trimmed and cut to the server's limit.
 *
 * Cutting here beats a `VALIDATION_ERROR` round trip, and the server still
 * validates: length is a contract, not a client convenience.
 */
export function withNote(draft: BookingDraft, note: string): BookingDraft {
  return { ...draft, note: note.trim().slice(0, NOTE_MAX_LENGTH) };
}

export type BookingProblem = 'NO_SERVICE' | 'NOTE_TOO_LONG';

export function bookingProblems(draft: BookingDraft): BookingProblem[] {
  const problems: BookingProblem[] = [];
  if (draft.serviceId === null) {
    problems.push('NO_SERVICE');
  }
  if (draft.note.length > NOTE_MAX_LENGTH) {
    problems.push('NOTE_TOO_LONG');
  }
  return problems;
}

export const BOOKING_PROBLEM_TEXTS: Record<BookingProblem, string> = {
  NO_SERVICE: '请选择要预约的服务。',
  NOTE_TOO_LONG: '备注过长，请精简后再提交。',
};

/** `POST /orders` — and nothing more: no money, no slot, no child, no status. */
export interface CreateOrderBody {
  serviceId: string;
  note?: string;
}

/** Thrown when a draft is not complete enough to be a request. */
export class BookingIncompleteError extends Error {
  readonly problems: BookingProblem[];

  constructor(problems: BookingProblem[]) {
    super(`Booking is incomplete: ${problems.join(', ')}`);
    this.name = 'BookingIncompleteError';
    this.problems = problems;
  }
}

/** An empty note is dropped: an omitted optional field is one less to validate. */
export function bookingRequest(draft: BookingDraft): CreateOrderBody {
  const problems = bookingProblems(draft);
  if (problems.length > 0) {
    throw new BookingIncompleteError(problems);
  }

  const note = draft.note.trim();
  return {
    serviceId: draft.serviceId as string,
    ...(note.length > 0 ? { note } : {}),
  };
}
