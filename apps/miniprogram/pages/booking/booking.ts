import { ensureContext } from '../../src/app-context';
import type { MentorContext } from '../../src/app-context';
import {
  BOOKING_PROBLEM_TEXTS,
  BookingIncompleteError,
  newBookingDraft,
  withNote,
  withService,
} from '../../src/core/booking';
import type { BookingDraft } from '../../src/core/booking';
import { errorMessageOf } from '../../src/core/errors';
import type { ServiceRowView } from '../../src/core/provider-view';
import { confirm, redirectTo, showToast } from '../../src/platform/wechat';
import { loadProviderDetail } from '../../src/services/discovery';
import { createOrder } from '../../src/services/orders';

/**
 * 创建预约 — the customer picks a service and (optionally) writes a note.
 *
 * The provider's next open slot is chosen **on the server** and claimed whole
 * (`claimNext` → `claimByRange`), so this screen cannot ask for a time the
 * provider never offered. No money is decided here either: the order that comes
 * back carries the server's own price snapshot.
 */
interface BookingData {
  loading: boolean;
  submitting: boolean;
  error: string;
  problem: string;
  providerName: string;
  services: ServiceRowView[];
  selectedServiceId: string;
  note: string;
}

type PageInstance = WechatMiniprogram.Page.Instance<BookingData, { context: MentorContext }> & {
  draft: BookingDraft;
  providerId: string;
  load(providerId: string, serviceId: string): Promise<void>;
};

const pageOptions = {
  data: {
    loading: true,
    submitting: false,
    error: '',
    problem: '',
    providerName: '',
    services: [] as ServiceRowView[],
    selectedServiceId: '',
    note: '',
  },

  draft: newBookingDraft(''),
  providerId: '',

  onLoad(this: PageInstance, options: Record<string, string | undefined>): void {
    const providerId = String(options.providerId ?? '');
    if (providerId.length === 0) {
      this.setData({ loading: false, error: '缺少导师编号。' });
      return;
    }
    this.providerId = providerId;
    void this.load(providerId, String(options.serviceId ?? ''));
  },

  async load(this: PageInstance, providerId: string, serviceId: string): Promise<void> {
    this.setData({ loading: true, error: '' });
    this.draft = newBookingDraft(providerId);

    try {
      const detail = await loadProviderDetail(ensureContext(), providerId);

      // A service passed by the detail screen wins; otherwise nothing is chosen
      // for the customer, and the submit button says why.
      const preselected = detail.provider.services.some((service) => service.id === serviceId)
        ? serviceId
        : '';
      this.draft = withService(this.draft, preselected.length > 0 ? preselected : null);

      this.setData({
        loading: false,
        providerName: detail.provider.name,
        services: detail.provider.services,
        selectedServiceId: preselected,
      });
    } catch (error) {
      this.setData({ loading: false, error: errorMessageOf(error) });
    }
  },

  async onRetry(this: PageInstance): Promise<void> {
    await this.load(this.providerId, this.data.selectedServiceId);
  },

  onSelectService(this: PageInstance, event: WechatMiniprogram.TouchEvent): void {
    const serviceId = String(event.currentTarget.dataset.id ?? '');
    this.draft = withService(this.draft, serviceId.length > 0 ? serviceId : null);
    this.setData({ selectedServiceId: serviceId, problem: '' });
  },

  onNoteInput(this: PageInstance, event: WechatMiniprogram.Input): void {
    const note = String(event.detail.value ?? '');
    this.draft = withNote(this.draft, note);
    this.setData({ note: this.draft.note });
  },

  async onSubmit(this: PageInstance): Promise<void> {
    const agreed = await confirm({
      title: '提交预约',
      content: '服务端会为你安排该导师最近一个可预约时段，订单金额以导师发布的服务为准。',
    });
    if (!agreed) {
      return;
    }

    this.setData({ submitting: true, problem: '' });
    try {
      const order = await createOrder(ensureContext(), this.draft);
      showToast('预约已提交');
      redirectTo(`/pages/payment/payment?id=${encodeURIComponent(order.id)}`);
    } catch (error) {
      if (error instanceof BookingIncompleteError) {
        this.setData({
          problem: error.problems.map((item) => BOOKING_PROBLEM_TEXTS[item]).join('；'),
        });
      } else {
        this.setData({ error: errorMessageOf(error) });
      }
    }
    this.setData({ submitting: false });
  },
};

// The WeChat typings only describe lifecycle methods; the rest is ours.
Page<BookingData, { context: MentorContext }>(
  pageOptions as unknown as WechatMiniprogram.Page.Options<BookingData, { context: MentorContext }>,
);
