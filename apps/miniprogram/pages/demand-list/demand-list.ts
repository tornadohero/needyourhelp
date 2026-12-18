import { ensureContext } from '../../src/app-context';
import type { MentorContext } from '../../src/app-context';
import { describeMyDemand } from '../../src/core/demand-view';
import type { DemandRowView } from '../../src/core/demand-view';
import { errorMessageOf } from '../../src/core/errors';
import { navigateTo, showToast } from '../../src/platform/wechat';
import { listMyDemands } from '../../src/services/demand';

interface DemandListData {
  loading: boolean;
  items: DemandRowView[];
  error: string;
}

type PageInstance = WechatMiniprogram.Page.Instance<DemandListData, { context: MentorContext }>;

const pageOptions = {
  data: { loading: true, items: [] as DemandRowView[], error: '' },

  async onShow(this: PageInstance): Promise<void> {
    this.setData({ loading: true });
    try {
      const page = await listMyDemands(ensureContext(), { page: 1, pageSize: 20 });
      this.setData({
        loading: false,
        items: page.items.map(describeMyDemand),
        error: '',
      });
    } catch (error) {
      this.setData({ loading: false, error: errorMessageOf(error) });
      showToast(errorMessageOf(error));
    }
  },

  onPublish(): void {
    navigateTo('/pages/demand/demand');
  },
};

Page<DemandListData, { context: MentorContext }>(
  pageOptions as unknown as WechatMiniprogram.Page.Options<
    DemandListData,
    { context: MentorContext }
  >,
);
