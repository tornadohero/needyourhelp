/**
 * Pre-home identity choice.
 *
 * This is a **local onboarding preference**, not an authorization claim: the
 * server still derives roles from the signed-in account and only an admin can
 * grant a role (`specs/07`, `AGENTS.md` §7). The choice decides where a new user
 * is guided first; it never changes what they are allowed to do.
 */
export const IDENTITY_KEY = 'mentor.identity';

export const IDENTITY_KINDS = ['parent', 'student', 'teacher'] as const;
export type IdentityKind = (typeof IDENTITY_KINDS)[number];

export interface IdentityDestination {
  /** A tab bar target must use `switchTab`; a normal page uses `navigateTo`. */
  tab: boolean;
  url: string;
}

const DESTINATIONS: Record<IdentityKind, IdentityDestination> = {
  parent: { tab: true, url: '/pages/home/home' },
  student: { tab: false, url: '/pages/provider-desk/provider-desk?capability=STUDENT_TUTOR' },
  teacher: { tab: false, url: '/pages/provider-desk/provider-desk?capability=TEACHER' },
};

export function normalizeIdentity(value: unknown): IdentityKind | null {
  return IDENTITY_KINDS.find((kind) => kind === value) ?? null;
}

/**
 * Route a chosen identity according to what the server already knows.
 *
 * A parent without guardian details is guided to complete the profile; a
 * student/teacher without a provider application is guided to create one. An
 * existing provider goes to the evidence page, where verification and teacher
 * compliance material are kept private.
 */
export function identityDestination(
  identity: IdentityKind,
  state: { profileComplete: boolean; hasProvider: boolean },
): IdentityDestination {
  if (identity === 'parent') {
    return state.profileComplete
      ? DESTINATIONS.parent
      : { tab: false, url: '/pages/me/me?onboarding=1' };
  }
  if (!state.hasProvider) {
    return DESTINATIONS[identity];
  }
  return { tab: false, url: '/pages/provider-verification/provider-verification' };
}
