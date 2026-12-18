import { ensureContext } from '../../src/app-context';
import type { MentorContext } from '../../src/app-context';
import { describePublishedDemand } from '../../src/core/demand-view';
import type { PublishedDemandRowView } from '../../src/core/demand-view';
import { errorMessageOf } from '../../src/core/errors';
import { listPublishedDemands } from '../../src/services/demand';

/** Approved student tutors and compliance-cleared teachers only (server-gated). */
interface ProviderDemandsData {
  loading: boolean;
  items: PublishedDemandRowView[];
  error: string;
}

type PageInstance = WechatMiniprogram.Page.Instance<
  ProviderDemandsData,
  { context: MentorContext }
>;

const pageOptions = {
  data: { loading: true, items: [] as PublishedDemandRowView[], error: '' },

  async onShow(this: PageInstance): Promise<void> {
    this.setData({ loading: true });
    try {
      const page = await listPublishedDemands(ensureContext(), { page: 1, pageSize: 20 });
      this.setData({
        loading: false,
        items: page.items.map(describePublishedDemand),
        error: '',
      });
    } catch (error) {
      this.setData({
        loading: false,
        error: errorMessageOf(error),
      });
    }
  },
};

Page<ProviderDemandsData, { context: MentorContext }>(
  pageOptions as unknown as WechatMiniprogram.Page.Options<
    ProviderDemandsData,
    { context: MentorContext }
  >,
);
