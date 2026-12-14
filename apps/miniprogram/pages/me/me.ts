import { navigateTo } from '../../src/platform/wechat';
import { ensureContext } from '../../src/app-context';
import type { MentorContext } from '../../src/app-context';
import { describeAccount } from '../../src/core/account';
import type { AccountView } from '../../src/core/account';
import { errorMessageOf } from '../../src/core/errors';
import { currentUser, ensureSession, signOut } from '../../src/services/auth';
import type { SessionState } from '../../src/services/auth';
import { getProfile, listConsents, updateProfile } from '../../src/services/profile';
import type { ProfileView } from '../../src/services/profile';
import type { ConsentView } from '../../src/core/consents';
import { cityChoices, cityName } from '../../src/core/cities';

/**
 * 我的 / 隐私与设置（T029）— `specs/11` §Parent pages.
 *
 * What this screen is responsible for:
 * - show the account as the server describes it, including a suspended state;
 * - edit display fields only (name, avatar, city, timezone);
 * - point to the consent history; withdrawal lives on its own screen.
 *
 * What it never does: decide roles or permissions locally, send a user id, or
 * hide a withdrawal behind a toggle the server does not know about
 * (`specs/07`, `specs/10`).
 */
interface MeData {
  loading: boolean;
  error: string;
  sessionState: SessionState;
  account: AccountView | null;
  profile: ProfileView | null;
  /** Chinese label for the stored city code. */
  profileCityText: string;
  consents: ConsentView[];
  /** Just a count here; the full history is one tap away. */
  activeConsentCount: number;
  editing: boolean;
  draftName: string;
  draftCity: string;
  busy: boolean;
  notice: string;
}

type PageInstance = WechatMiniprogram.Page.Instance<MeData, { context: MentorContext }> & {
  load(): Promise<void>;
};

function displayCity(profile: ProfileView | null): string {
  return profile?.cityCode ? cityName(profile.cityCode) : '未填写';
}

const pageOptions = {
  data: {
    loading: true,
    error: '',
    sessionState: 'unknown' as SessionState,
    account: null as AccountView | null,
    profile: null as ProfileView | null,
    profileCityText: '未填写',
    consents: [] as ConsentView[],
    activeConsentCount: 0,
    editing: false,
    draftName: '',
    draftCity: '',
    busy: false,
    notice: '',
  },

  async onShow(this: PageInstance): Promise<void> {
    await this.load();
  },

  async load(this: PageInstance): Promise<void> {
    this.setData({ loading: true, error: '', notice: '' });

    const sessionState = await ensureSession(ensureContext());
    this.setData({ sessionState });

    if (sessionState !== 'signed-in') {
      this.setData({
        loading: false,
        account: null,
        profile: null,
        profileCityText: '未填写',
        consents: [],
        activeConsentCount: 0,
      });
      return;
    }

    try {
      const [me, profile, consents] = await Promise.all([
        currentUser(ensureContext()),
        getProfile(ensureContext()),
        listConsents(ensureContext()),
      ]);
      this.setData({
        loading: false,
        account: describeAccount(me),
        profile,
        profileCityText: displayCity(profile),
        consents,
        activeConsentCount: consents.filter((consent) => consent.active).length,
        draftName: profile.displayName,
        draftCity: profile.cityCode ?? '',
      });
    } catch (error) {
      this.setData({ loading: false, error: errorMessageOf(error) });
    }
  },

  /**
   * Open the provider desk.
   *
   * The desk is reachable by anyone: whether an account may publish is the
   * server's answer, not something the client decides up front (`specs/07`).
   */
  onOpenDesk(this: PageInstance): void {
    navigateTo('/pages/provider-desk/provider-desk');
  },

  async onRetry(this: PageInstance): Promise<void> {
    await this.load();
  },

  onEdit(this: PageInstance): void {
    this.setData({ editing: true });
  },

  onCancelEdit(this: PageInstance): void {
    const profile = this.data.profile;
    this.setData({
      editing: false,
      draftName: profile?.displayName ?? '',
      draftCity: profile?.cityCode ?? '',
    });
  },

  onNameInput(this: PageInstance, event: WechatMiniprogram.Input): void {
    this.setData({ draftName: String(event.detail.value ?? '') });
  },

  /** The combobox selects a known code; never send typed Chinese to the API. */
  onCityChange(this: PageInstance, event: WechatMiniprogram.CustomEvent<{ code: string }>): void {
    this.setData({ draftCity: String(event.detail?.code ?? '') });
  },

  async onSave(this: PageInstance): Promise<void> {
    const name = this.data.draftName.trim();
    if (name.length === 0) {
      this.setData({ error: '昵称不能为空。' });
      return;
    }
    const city = this.data.draftCity.trim();
    // Last line of defence: a half-typed name must never reach the DTO, which
    // only accepts the stable uppercase city code.
    if (city.length > 0 && !cityChoices().some((option) => option.code === city)) {
      this.setData({ error: '请从下拉列表中选择城市。' });
      return;
    }

    this.setData({ busy: true, error: '', notice: '' });
    try {
      // Only display fields: the server decides everything else.
      const profile = await updateProfile(ensureContext(), {
        displayName: name,
        ...(city.length > 0 ? { cityCode: city } : {}),
      });
      this.setData({
        busy: false,
        editing: false,
        profile,
        profileCityText: displayCity(profile),
        notice: '已保存。',
      });
    } catch (error) {
      this.setData({ busy: false, error: errorMessageOf(error) });
    }
  },

  /** The history and the withdrawal right live on their own screen. */
  onOpenConsents(this: PageInstance): void {
    navigateTo('/pages/consents/consents');
  },

  async onSignOut(this: PageInstance): Promise<void> {
    this.setData({ busy: true });
    const sessionState = await signOut(ensureContext());
    this.setData({
      busy: false,
      sessionState,
      account: null,
      profile: null,
      profileCityText: '未填写',
      consents: [],
      activeConsentCount: 0,
      notice: '已退出登录。',
    });
  },
};

// The WeChat typings only describe lifecycle methods; the handlers above are ours.
Page<MeData, { context: MentorContext }>(
  pageOptions as unknown as WechatMiniprogram.Page.Options<MeData, { context: MentorContext }>,
);
