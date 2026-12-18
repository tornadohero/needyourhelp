import { describe, expect, it } from 'vitest';

import { identityDestination, normalizeIdentity } from './identity';

describe('normalizeIdentity', () => {
  it('accepts only the three documented choices', () => {
    expect(normalizeIdentity('parent')).toBe('parent');
    expect(normalizeIdentity('student')).toBe('student');
    expect(normalizeIdentity('teacher')).toBe('teacher');
    expect(normalizeIdentity('ADMIN')).toBeNull();
    expect(normalizeIdentity(null)).toBeNull();
  });
});

describe('identityDestination', () => {
  it('guides an incomplete parent to the profile', () => {
    expect(identityDestination('parent', { profileComplete: false, hasProvider: false })).toEqual({
      tab: false,
      url: '/pages/me/me?onboarding=1',
    });
  });

  it('opens the home tab for a parent with a profile', () => {
    expect(identityDestination('parent', { profileComplete: true, hasProvider: false })).toEqual({
      tab: true,
      url: '/pages/home/home',
    });
  });

  it('pre-selects the matching capability for a new provider', () => {
    expect(
      identityDestination('student', { profileComplete: false, hasProvider: false }).url,
    ).toContain('STUDENT_TUTOR');
    expect(
      identityDestination('teacher', { profileComplete: false, hasProvider: false }).url,
    ).toContain('TEACHER');
  });

  it('sends an existing provider to private evidence upload', () => {
    expect(identityDestination('teacher', { profileComplete: false, hasProvider: true })).toEqual({
      tab: false,
      url: '/pages/provider-verification/provider-verification',
    });
  });
});
