import { ensureContext } from '../../src/app-context';
import type { MentorContext } from '../../src/app-context';
import { errorMessageOf } from '../../src/core/errors';
import { DEFAULT_FILTER, normalizeFilter } from '../../src/core/filters';
import type { HomeRole, NextActionView } from '../../src/core/home';
import { QUICK_CATEGORIES } from '../../src/core/quick-categories';
import { LAST_FILTER_KEY } from '../../src/core/insights';
import { confirm, navigateTo, showToast, writeStored } from '../../src/platform/wechat';
import { ensureSession } from '../../src/services/auth';
import type { SessionState } from '../../src/services/auth';
import { loadHome, submitReview } from '../../src/services/home';
import type {
  ChildProgressView,
  ComplianceView,
  ContinueSearchView,
  DeskHealthView,
  PendingReviewView,
  ReputationView,
  WeeklyView,
} from '../../src/core/insights';
import type { ProviderRowView } from '../../src/core/provider-view';
import { completeOrder, confirmOrder, startOrder } from '../../src/services/provider-desk';

/**
 * Home (P0) — the to-do list of the marketplace, for both sides.
 *
 * The first screen answers "what do I do next": the parent sees payment, the
 * wait for acceptance and the lesson ahead; the mentor sees today's lessons and
 * the orders waiting for accept / start / finish. Everything else is a second
 * screen, reachable from the entries at the bottom.
 */
interface HomeData {
  loading: boolean;
  sessionState: SessionState;
  error: string;
  displayName: string;
  /** Guardian city shown in the header, in Chinese. */
  cityText: string;
  role: HomeRole;
  items: NextActionView[];
  today: NextActionView[];
  conversations: number;
  database: 'up' | 'down' | 'unknown';
  busy: boolean;

  // Marketplace landing sections.
  searchKeyword: string;
  quickCategories: typeof QUICK_CATEGORIES;
  featuredProviders: ProviderRowView[];
  /** Illustrative demand examples; V1 has no demand-posting API. */
  demandExamples: { title: string; detail: string; suggestion: string }[];
  /** Public guarantees, each tied to implemented platform behaviour. */
  assurances: { title: string; detail: string }[];

  // P1
  continueSearch:
    (ContinueSearchView & { providers: ProviderRowView[]; summaryText: string }) | null;
  pendingReviews: PendingReviewView[];
  reputation: ReputationView | null;
  deskHealth: DeskHealthView | null;

  // P2
  children: ChildProgressView[];
  weekly: WeeklyView;
  compliance: ComplianceView | null;

  // Review sheet
  reviewing: boolean;
  reviewOrderId: string;
  reviewRating: number;
  reviewContent: string;
  stars: number[];
}

type PageInstance = WechatMiniprogram.Page.Instance<HomeData, { context: MentorContext }> & {
  load(): Promise<void>;
};

const pageOptions = {
  data: {
    loading: true,
    sessionState: 'unknown',
    error: '',
    displayName: '',
    cityText: '选择城市',
    role: 'parent',
    items: [] as NextActionView[],
    today: [] as NextActionView[],
    conversations: 0,
    database: 'unknown',
    busy: false,
    searchKeyword: '',
    quickCategories: QUICK_CATEGORIES,
    featuredProviders: [] as ProviderRowView[],
    demandExamples: [
      {
        title: '北京 · 海淀 · 初二数学',
        detail: '希望找数学专业大学生，周末线下辅导。',
        suggestion: '可在搜索框输入“数学”，或按年级筛选后联系老师。',
      },
      {
        title: '上海 · 徐汇 · 高一英语',
        detail: '希望找英语专业大学生，线上辅导。',
        suggestion: '可在发现页选择线上授课并搜索“英语”。',
      },
    ],
    assurances: [
      { title: '学历认证', detail: '导师可提交学历材料并进入审核流程。' },
      { title: '身份审核', detail: '导师身份需通过平台审核后才可展示服务。' },
      { title: '交易保障', detail: '订单与支付由平台记录；退款按平台规则处理。' },
      { title: '平台服务', detail: '消息与评价留痕，可举报和屏蔽异常用户。' },
    ],
    continueSearch: null,
    pendingReviews: [] as PendingReviewView[],
    reputation: null,
    deskHealth: null,
    children: [] as ChildProgressView[],
    weekly: { completedThisWeek: 0 },
    compliance: null,
    reviewing: false,
    reviewOrderId: '',
    reviewRating: 0,
    reviewContent: '',
    stars: [1, 2, 3, 4, 5],
  },

  async onShow(this: PageInstance): Promise<void> {
    await this.load();
  },

  async onPullDownRefresh(this: PageInstance): Promise<void> {
    await this.load();
    wx.stopPullDownRefresh();
  },

  async load(this: PageInstance): Promise<void> {
    this.setData({ loading: true, error: '' });

    const sessionState = await ensureSession(ensureContext());
    this.setData({ sessionState });
    if (sessionState !== 'signed-in') {
      this.setData({ loading: false });
      return;
    }

    try {
      const home = await loadHome(ensureContext());
      this.setData({
        loading: false,
        displayName: home.displayName,
        cityText: home.cityText,
        role: home.role,
        items: home.role === 'parent' ? home.parentToDo : home.providerToDo,
        today: home.today,
        conversations: home.conversations,
        database: home.database,
        // `loadHome` already fetched the first discovery page for "继续找老师";
        // the marketplace header reuses the same three real providers.
        featuredProviders: home.continueSearch?.providers ?? [],
        continueSearch:
          home.continueSearch === null
            ? null
            : {
                ...home.continueSearch,
                // A summary is a sentence, not an array, once it is rendered.
                summaryText: home.continueSearch.summary.join(' · '),
              },
        pendingReviews: home.pendingReviews,
        reputation: home.reputation,
        deskHealth: home.deskHealth,
        children: home.children,
        weekly: home.weekly,
        compliance: home.compliance,
      });
    } catch (error) {
      this.setData({ loading: false, error: errorMessageOf(error) });
    }
  },

  async onRetry(this: PageInstance): Promise<void> {
    await this.load();
  },

  onOpenDiscover(): void {
    wx.switchTab({ url: '/pages/discover/discover' });
  },

  onSearchInput(this: PageInstance, event: WechatMiniprogram.Input): void {
    this.setData({ searchKeyword: String(event.detail.value ?? '') });
  },

  /** Search tutors on the discovery tab; demands are only an example in V1. */
  onSearch(this: PageInstance): void {
    const keyword = this.data.searchKeyword.trim().slice(0, 64);
    writeStored(LAST_FILTER_KEY, normalizeFilter({ ...DEFAULT_FILTER, keyword }));
    wx.switchTab({ url: '/pages/discover/discover' });
  },

  /** V1 has no demand-posting API yet; this opens the tutor discovery list. */
  onPublishDemand(): void {
    wx.switchTab({ url: '/pages/discover/discover' });
  },

  /** The header city opens the profile, where the guardian city is editable. */
  onOpenCity(): void {
    navigateTo('/pages/me/me');
  },

  onOpenMessages(): void {
    wx.switchTab({ url: '/pages/messages/messages' });
  },

  /** A tile is a shortcut into a real discovery filter, not a decorative icon. */
  onQuickCategory(this: PageInstance, event: WechatMiniprogram.TouchEvent): void {
    const index = Number(event.currentTarget.dataset.index ?? -1);
    const category = this.data.quickCategories[index];
    if (category === undefined) {
      return;
    }
    writeStored(LAST_FILTER_KEY, normalizeFilter({ ...DEFAULT_FILTER, ...category.filter }));
    wx.switchTab({ url: '/pages/discover/discover' });
  },

  onOpenDesk(): void {
    navigateTo('/pages/provider-desk/provider-desk');
  },

  onOpenProvider(this: PageInstance, event: WechatMiniprogram.TouchEvent): void {
    const id = String(event.currentTarget.dataset.id ?? '');
    if (id.length > 0) {
      navigateTo(`/pages/provider/provider?id=${encodeURIComponent(id)}`);
    }
  },

  /** Open the review sheet for one finished lesson. */
  onOpenReview(this: PageInstance, event: WechatMiniprogram.TouchEvent): void {
    const id = String(event.currentTarget.dataset.id ?? '');
    if (id.length === 0) {
      return;
    }
    this.setData({ reviewing: true, reviewOrderId: id, reviewRating: 0, reviewContent: '' });
  },

  onCloseReview(this: PageInstance): void {
    this.setData({ reviewing: false, reviewOrderId: '', reviewRating: 0, reviewContent: '' });
  },

  onPickStar(this: PageInstance, event: WechatMiniprogram.TouchEvent): void {
    this.setData({ reviewRating: Number(event.currentTarget.dataset.value ?? 0) });
  },

  onReviewInput(this: PageInstance, event: WechatMiniprogram.Input): void {
    this.setData({ reviewContent: String(event.detail.value ?? '') });
  },

  async onSubmitReview(this: PageInstance): Promise<void> {
    if (this.data.reviewRating === 0) {
      return;
    }

    this.setData({ busy: true });
    try {
      await submitReview(
        ensureContext(),
        this.data.reviewOrderId,
        this.data.reviewRating,
        this.data.reviewContent,
      );
      this.setData({ reviewing: false, reviewRating: 0, reviewContent: '', reviewOrderId: '' });
      await this.load();
    } catch (error) {
      showToast(errorMessageOf(error));
    }
    this.setData({ busy: false });
  },

  onOpenOrder(this: PageInstance, event: WechatMiniprogram.TouchEvent): void {
    const id = String(event.currentTarget.dataset.id ?? '');
    if (id.length > 0) {
      navigateTo(`/pages/order-detail/order-detail?id=${encodeURIComponent(id)}`);
    }
  },

  /**
   * Run a card's action.
   *
   * A command (accept / start / finish) is confirmed first and then re-reads
   * the home: the server owns the state machine, so the screen shows whatever
   * it answers instead of assuming the write worked.
   */
  async onAction(this: PageInstance, event: WechatMiniprogram.TouchEvent): Promise<void> {
    const id = String(event.currentTarget.dataset.id ?? '');
    const action = String(event.currentTarget.dataset.action ?? 'view');

    if (action === 'pay') {
      navigateTo(`/pages/payment/payment?id=${encodeURIComponent(id)}`);
      return;
    }
    if (action === 'view' || action === 'wait') {
      navigateTo(`/pages/order-detail/order-detail?id=${encodeURIComponent(id)}`);
      return;
    }

    const titles: Record<string, { title: string; content: string }> = {
      confirm: { title: '接单', content: '接单后课程正式确定，家长可以看到。' },
      start: { title: '开始服务', content: '标记开始后进入服务中状态。' },
      complete: { title: '完成服务', content: '完成后进入结算，不可撤销。' },
    };
    const prompt = titles[action];
    if (prompt === undefined) {
      return;
    }

    const agreed = await confirm(prompt);
    if (!agreed) {
      return;
    }

    this.setData({ busy: true });
    try {
      if (action === 'confirm') {
        await confirmOrder(ensureContext(), id);
      } else if (action === 'start') {
        await startOrder(ensureContext(), id);
      } else {
        await completeOrder(ensureContext(), id);
      }
      await this.load();
    } catch (error) {
      showToast(errorMessageOf(error));
    }
    this.setData({ busy: false });
  },
};

// The WeChat typings only describe lifecycle methods; the rest is ours.
Page<HomeData, { context: MentorContext }>(
  pageOptions as unknown as WechatMiniprogram.Page.Options<HomeData, { context: MentorContext }>,
);
