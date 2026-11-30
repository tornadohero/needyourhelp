import type { ConsentTypeName } from '@mentor/api-contracts';

import { ensureContext } from '../../src/app-context';
import type { MentorContext } from '../../src/app-context';
import { describeConsentRows, withdrawalMessage } from '../../src/core/consents';
import type { ConsentRowView } from '../../src/core/consents';
import { errorMessageOf } from '../../src/core/errors';
import { confirm } from '../../src/platform/wechat';
import { listConsents, revokeConsent } from '../../src/services/profile';

/**
 * 隐私与同意 — a management screen, not a checkbox farm.
 *
 * Withdrawal is a right (`specs/10-privacy-and-minors.md`), so it stays
 * available for every consent. Each row first explains what the consent does
 * and what withdrawal changes, so the button is not a meaningless extra tap.
 */
interface ConsentsData {
  loading: boolean;
  busy: boolean;
  error: string;
  notice: string;
  rows: ConsentRowView[];
}

type PageInstance = WechatMiniprogram.Page.Instance<ConsentsData, { context: MentorContext }> & {
  load(): Promise<void>;
};

const pageOptions = {
  data: {
    loading: true,
    busy: false,
    error: '',
    notice: '',
    rows: [] as ConsentRowView[],
  },

  onLoad(this: PageInstance): void {
    void this.load();
  },

  async load(this: PageInstance): Promise<void> {
    this.setData({ loading: true, error: '' });
    try {
      const rows = describeConsentRows(await listConsents(ensureContext()));
      this.setData({ loading: false, rows });
    } catch (error) {
      this.setData({ loading: false, error: errorMessageOf(error) });
    }
  },

  async onRevoke(this: PageInstance, event: WechatMiniprogram.TouchEvent): Promise<void> {
    const type = String(event.currentTarget.dataset.type ?? '') as ConsentTypeName;
    const row = this.data.rows.find((item) => item.type === type);
    if (row === undefined || this.data.busy) {
      return;
    }

    const agreed = await confirm({ title: '撤回同意', content: withdrawalMessage(row) });
    if (!agreed) {
      return;
    }

    this.setData({ busy: true, error: '', notice: '' });
    try {
      await revokeConsent(ensureContext(), type);
      const rows = describeConsentRows(await listConsents(ensureContext()));
      this.setData({ busy: false, rows, notice: `已撤回「${row.label}」。` });
    } catch (error) {
      this.setData({ busy: false, error: errorMessageOf(error) });
    }
  },
};

Page<ConsentsData, { context: MentorContext }>(
  pageOptions as unknown as WechatMiniprogram.Page.Options<
    ConsentsData,
    { context: MentorContext }
  >,
);
