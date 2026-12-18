import { ensureContext } from '../../src/app-context';
import type { MentorContext } from '../../src/app-context';
import {
  cityPickerCodeAt,
  cityPickerIndexForCode,
  cityPickerLabelAt,
  cityPickerLabels,
} from '../../src/core/cities';
import {
  DEMAND_PROBLEM_TEXTS,
  GRADE_BAND_OPTIONS,
  demandRequest,
  gradeOptionsForBand,
  newDemandDraft,
  subjectOptionsForBand,
  withDescription,
} from '../../src/core/demand-form';
import type { DemandDraft } from '../../src/core/demand-form';
import { errorMessageOf } from '../../src/core/errors';
import {
  hideLoading,
  navigateTo,
  redirectTo,
  showLoading,
  showToast,
} from '../../src/platform/wechat';
import { createDemand } from '../../src/services/demand';
import { getProfile } from '../../src/services/profile';

/** Parent publishes a tutoring request; the server decides visibility. */
interface DemandData {
  draft: DemandDraft;
  cityLabels: string[];
  cityIndex: number;
  cityLabel: string;
  bandLabels: string[];
  bandIndex: number;
  bandLabel: string;
  gradeLabels: string[];
  gradeIndex: number;
  gradeLabel: string;
  subjectLabels: string[];
  subjectIndex: number;
  subjectLabel: string;
  submitting: boolean;
  error: string;
}

type PageInstance = WechatMiniprogram.Page.Instance<DemandData, { context: MentorContext }>;

/** WeChat has no `crypto.randomUUID`; this is unique enough for button retries. */
function requestKey(): string {
  return `demand-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`;
}

const pageOptions = {
  data: {
    draft: newDemandDraft(),
    cityLabels: cityPickerLabels(),
    cityIndex: 0,
    cityLabel: cityPickerLabelAt(0),
    bandLabels: ['请选择', ...GRADE_BAND_OPTIONS.map((option) => option.label)],
    bandIndex: 0,
    bandLabel: '请选择',
    gradeLabels: ['请先选择年级阶段'],
    gradeIndex: 0,
    gradeLabel: '请先选择年级阶段',
    subjectLabels: ['请先选择年级阶段'],
    subjectIndex: 0,
    subjectLabel: '请先选择年级阶段',
    submitting: false,
    error: '',
  },

  async onLoad(this: PageInstance): Promise<void> {
    const profile = await getProfile(ensureContext()).catch(() => null);
    const cityCode = profile?.cityCode ?? '';
    if (cityCode !== '') {
      const index = cityPickerIndexForCode(cityCode);
      this.setData({
        draft: { ...this.data.draft, cityCode },
        cityIndex: index,
        cityLabel: cityPickerLabelAt(index),
      });
    }
  },

  onCityPick(this: PageInstance, event: WechatMiniprogram.PickerChange): void {
    const index = Number(event.detail.value ?? 0);
    const cityCode = cityPickerCodeAt(index);
    this.setData({
      cityIndex: index,
      cityLabel: cityPickerLabelAt(index),
      draft: { ...this.data.draft, cityCode },
    });
  },

  onBandPick(this: PageInstance, event: WechatMiniprogram.PickerChange): void {
    const index = Number(event.detail.value ?? 0);
    const band = GRADE_BAND_OPTIONS[index - 1];
    const gradeBand = band?.code ?? '';
    this.setData({
      bandIndex: index,
      bandLabel: band?.label ?? '请选择',
      gradeLabels:
        gradeBand === ''
          ? ['请先选择年级阶段']
          : ['请选择', ...gradeOptionsForBand(gradeBand).map((option) => option.label)],
      gradeIndex: 0,
      gradeLabel: '请选择',
      subjectLabels:
        gradeBand === ''
          ? ['请先选择年级阶段']
          : ['请选择', ...subjectOptionsForBand(gradeBand).map((option) => option.label)],
      subjectIndex: 0,
      subjectLabel: '请选择',
      draft: { ...this.data.draft, gradeBand, gradeCode: '', subjectCode: '' },
    });
  },

  onGradePick(this: PageInstance, event: WechatMiniprogram.PickerChange): void {
    const index = Number(event.detail.value ?? 0);
    const option = gradeOptionsForBand(this.data.draft.gradeBand)[index - 1];
    this.setData({
      gradeIndex: index,
      gradeLabel: option?.label ?? '请选择',
      draft: { ...this.data.draft, gradeCode: option?.code ?? '' },
    });
  },

  onSubjectPick(this: PageInstance, event: WechatMiniprogram.PickerChange): void {
    const index = Number(event.detail.value ?? 0);
    const option = subjectOptionsForBand(this.data.draft.gradeBand)[index - 1];
    this.setData({
      subjectIndex: index,
      subjectLabel: option?.label ?? '请选择',
      draft: { ...this.data.draft, subjectCode: option?.code ?? '' },
    });
  },

  onDistrictInput(this: PageInstance, event: WechatMiniprogram.Input): void {
    this.setData({ draft: { ...this.data.draft, district: String(event.detail.value ?? '') } });
  },

  onDescriptionInput(this: PageInstance, event: WechatMiniprogram.Input): void {
    this.setData({
      draft: withDescription(this.data.draft, String(event.detail.value ?? '')),
    });
  },

  async onSubmit(this: PageInstance): Promise<void> {
    if (this.data.submitting) {
      return;
    }
    let body;
    try {
      body = demandRequest(this.data.draft);
    } catch (error) {
      const problems = (error as { problems?: string[] }).problems ?? [];
      const message = problems
        .map((problem) => DEMAND_PROBLEM_TEXTS[problem as keyof typeof DEMAND_PROBLEM_TEXTS])
        .join(' ');
      this.setData({ error: message || '请完善需求信息。' });
      return;
    }

    this.setData({ submitting: true, error: '' });
    showLoading('正在提交');
    try {
      await createDemand(ensureContext(), body, requestKey());
      hideLoading();
      showToast('已提交，平台将在 12 小时内审核');
      redirectTo('/pages/demand-list/demand-list');
    } catch (error) {
      hideLoading();
      this.setData({ submitting: false, error: errorMessageOf(error) });
      showToast(errorMessageOf(error));
    }
  },

  onMyDemands(): void {
    navigateTo('/pages/demand-list/demand-list');
  },
};

Page<DemandData, { context: MentorContext }>(
  pageOptions as unknown as WechatMiniprogram.Page.Options<DemandData, { context: MentorContext }>,
);
