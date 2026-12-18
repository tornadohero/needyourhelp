import { ensureContext } from '../../src/app-context';
import type { MentorContext } from '../../src/app-context';
import { errorMessageOf } from '../../src/core/errors';
import { IDENTITY_KEY, identityDestination, normalizeIdentity } from '../../src/core/identity';
import type { IdentityKind } from '../../src/core/identity';
import { navigateTo, readStored, showToast, writeStored } from '../../src/platform/wechat';
import { ensureSession } from '../../src/services/auth';
import { getProfile } from '../../src/services/profile';
import { myProviderStatus } from '../../src/services/provider-desk';

/**
 * First-run identity choice (FE-00).
 *
 * The choice is a local hint for onboarding only. It never grants a role, and
 * the server remains the source of truth for what an account may do
 * (`specs/07`, `AGENTS.md` §7). Returning users skip this page.
 */
interface IdentityData {
  choosing: boolean;
  error: string;
}

type PageInstance = WechatMiniprogram.Page.Instance<IdentityData, { context: MentorContext }> & {
  onboardingState(
    identity: IdentityKind,
  ): Promise<{ profileComplete: boolean; hasProvider: boolean }>;
};

const pageOptions = {
  data: {
    choosing: false,
    error: '',
  },

  onLoad(this: PageInstance): void {
    const chosen = normalizeIdentity(readStored<unknown>(IDENTITY_KEY));
    if (chosen !== null) {
      wx.switchTab({ url: '/pages/home/home' });
    }
  },

  async onChoose(this: PageInstance, event: WechatMiniprogram.TouchEvent): Promise<void> {
    if (this.data.choosing) {
      return;
    }

    const identity = normalizeIdentity(event.currentTarget.dataset.identity);
    if (identity === null) {
      return;
    }

    writeStored(IDENTITY_KEY, identity);
    this.setData({ choosing: true, error: '' });

    try {
      const sessionState = await ensureSession(ensureContext());
      if (sessionState !== 'signed-in') {
        this.setData({ choosing: false, error: '登录尚未完成，请稍后重试。' });
        return;
      }

      const state = await this.onboardingState(identity);
      const destination = identityDestination(identity, state);
      this.setData({ choosing: false });
      if (destination.tab) {
        wx.switchTab({ url: destination.url });
      } else {
        navigateTo(destination.url);
      }
    } catch (error) {
      this.setData({ choosing: false, error: errorMessageOf(error) });
      showToast(errorMessageOf(error));
    }
  },

  /** Only server answers decide whether onboarding is needed. */
  async onboardingState(
    this: PageInstance,
    identity: IdentityKind,
  ): Promise<{ profileComplete: boolean; hasProvider: boolean }> {
    if (identity === 'parent') {
      const profile = await getProfile(ensureContext()).catch(() => null);
      return { profileComplete: profile?.hasGuardianDetails === true, hasProvider: false };
    }
    const hasProvider = await myProviderStatus(ensureContext()).catch(() => false);
    return { profileComplete: false, hasProvider };
  },
};

Page<IdentityData, { context: MentorContext }>(
  pageOptions as unknown as WechatMiniprogram.Page.Options<
    IdentityData,
    { context: MentorContext }
  >,
);
