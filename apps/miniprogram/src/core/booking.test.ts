import { describe, expect, it } from 'vitest';

import {
  BOOKING_PROBLEM_TEXTS,
  BookingIncompleteError,
  NOTE_MAX_LENGTH,
  bookingProblems,
  bookingRequest,
  newBookingDraft,
  withNote,
  withService,
} from './booking';

describe('booking draft', () => {
  it('starts with only a provider — no time and no child', () => {
    expect(newBookingDraft('provider-1')).toEqual({
      providerId: 'provider-1',
      serviceId: null,
      note: '',
    });
  });

  it('trims and bounds the note to the server’s limit', () => {
    const draft = withNote(newBookingDraft('p'), `  ${'x'.repeat(600)}  `);
    expect(draft.note).toHaveLength(NOTE_MAX_LENGTH);
    expect(draft.note.startsWith('x')).toBe(true);
  });

  it('requires a service and nothing else to be complete', () => {
    expect(bookingProblems(newBookingDraft('p'))).toEqual(['NO_SERVICE']);
    expect(bookingProblems(withService(newBookingDraft('p'), 'service-1'))).toEqual([]);
  });
});

describe('bookingRequest', () => {
  it('sends only the service: no money, no slot, no child, no status', () => {
    const draft = withService(newBookingDraft('p'), 'service-1');
    const body = bookingRequest(draft);

    expect(body).toEqual({ serviceId: 'service-1' });
    const serialized = JSON.stringify(body);
    for (const forbidden of ['amount', 'price', 'scheduled', 'childId', 'status', 'providerId']) {
      expect(serialized).not.toContain(forbidden);
    }
  });

  it('drops an empty note but carries a real one', () => {
    expect(bookingRequest(withService(newBookingDraft('p'), 's'))).toEqual({ serviceId: 's' });
    expect(
      bookingRequest(withNote(withService(newBookingDraft('p'), 's'), '  先補基礎  ')),
    ).toEqual({ serviceId: 's', note: '先補基礎' });
  });

  it('refuses an incomplete draft with the server-shaped problem list', () => {
    try {
      bookingRequest(newBookingDraft('p'));
      throw new Error('should have thrown');
    } catch (error) {
      expect(error).toBeInstanceOf(BookingIncompleteError);
      expect((error as BookingIncompleteError).problems).toEqual(['NO_SERVICE']);
      expect(BOOKING_PROBLEM_TEXTS.NO_SERVICE).toContain('服务');
    }
  });
});
