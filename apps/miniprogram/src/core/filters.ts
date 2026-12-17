import type {
  CapabilityTypeName,
  DeliveryModeName,
  ProviderSortName,
  ProviderTypeName,
} from '@mentor/api-contracts';

import { cityName } from './cities';

/**
 * Mirrors the contract's `DELIVERY_MODES` / `PROVIDER_SORTS` (`@mentor/api-contracts`).
 *
 * These are the only contract **values** the client needs at runtime, and the
 * devtools cannot resolve a workspace npm package — one unresolved `require`
 * used to blank every page. So they live here as literals and a drift test
 * (`filters.test.ts` §contract drift) fails if the contract ever changes them.
 * Everything else this app takes from the contract is `import type`, which the
 * TypeScript compiler erases.
 */
export const DELIVERY_MODES = ['ONLINE', 'OFFLINE', 'HYBRID'] as const;
export const PROVIDER_SORTS = ['relevance', 'rating', 'newest'] as const;
export const CAPABILITY_TYPES = [
  'STUDENT_TUTOR',
  'GRADUATE_TUTOR',
  'PHD_TUTOR',
  'TEACHER',
  'CAREER_MENTOR',
] as const;

const CAPABILITY_LABELS: Record<CapabilityTypeName, string> = {
  STUDENT_TUTOR: '大学生家教',
  GRADUATE_TUTOR: '研究生家教',
  PHD_TUTOR: '博士家教',
  TEACHER: '教师',
  CAREER_MENTOR: '职业导师',
};

/**
 * Search filters for `GET /providers` (T030).
 *
 * The free-text `keyword` maps to the server's bounded public search over name,
 * headline, bio and service title/description. School and major are not
 * structured public fields in V1, so a keyword mentioning them only matches
 * where tutors actually wrote them. No filtering is done client-side.
 */
export interface ProviderFilter {
  domain: ProviderTypeName;
  /** The API's `providerType`: a capability such as `STUDENT_TUTOR`. */
  providerType: CapabilityTypeName | '';
  city: string;
  subject: string;
  grade: string;
  /** Free-text hint over name / headline / bio / service title. */
  keyword: string;
  deliveryMode: DeliveryModeName | '';
  verifiedOnly: boolean;
  minPrice: number | null;
  maxPrice: number | null;
  /** Lowest average rating (0–5) and fewest completed lessons. */
  minRating: number | null;
  minCompletedOrders: number | null;
  sort: ProviderSortName;
}

export const DEFAULT_FILTER: ProviderFilter = {
  domain: 'TUTORING',
  providerType: '',
  city: '',
  subject: '',
  grade: '',
  keyword: '',
  deliveryMode: '',
  verifiedOnly: false,
  minPrice: null,
  maxPrice: null,
  minRating: null,
  minCompletedOrders: null,
  sort: 'relevance',
};

function isCapabilityType(value: string): value is CapabilityTypeName {
  return (CAPABILITY_TYPES as readonly string[]).includes(value);
}

function isDeliveryMode(value: string): value is DeliveryModeName {
  return (DELIVERY_MODES as readonly string[]).includes(value);
}

function isSort(value: string): value is ProviderSortName {
  return (PROVIDER_SORTS as readonly string[]).includes(value);
}

function isMoney(value: number | null): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

/**
 * Clean up what a user typed.
 *
 * Codes are upper case server-side (`specs/04`), so they are normalised here;
 * an unknown delivery mode or sort falls back to the default instead of
 * producing a request the server would refuse with `VALIDATION_ERROR`.
 */
export function normalizeFilter(filter: Partial<ProviderFilter> = {}): ProviderFilter {
  const merged: ProviderFilter = { ...DEFAULT_FILTER, ...filter };

  const city = merged.city.trim().toUpperCase();
  const subject = merged.subject.trim().toUpperCase();
  const grade = merged.grade.trim().toUpperCase();
  const keyword = typeof merged.keyword === 'string' ? merged.keyword.trim().slice(0, 64) : '';

  let minPrice = isMoney(merged.minPrice) ? Math.trunc(merged.minPrice) : null;
  let maxPrice = isMoney(merged.maxPrice) ? Math.trunc(merged.maxPrice) : null;
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    // A range the user inverted is dropped rather than silently swapped.
    minPrice = null;
    maxPrice = null;
  }

  return {
    domain: merged.domain === 'CAREER' ? 'CAREER' : 'TUTORING',
    providerType: isCapabilityType(merged.providerType) ? merged.providerType : '',
    city,
    subject,
    grade,
    keyword,
    deliveryMode: isDeliveryMode(merged.deliveryMode) ? merged.deliveryMode : '',
    verifiedOnly: merged.verifiedOnly === true,
    minPrice,
    maxPrice,
    minRating:
      typeof merged.minRating === 'number' &&
      Number.isFinite(merged.minRating) &&
      merged.minRating >= 0 &&
      merged.minRating <= 5
        ? Math.round(merged.minRating * 100) / 100
        : null,
    minCompletedOrders:
      typeof merged.minCompletedOrders === 'number' &&
      Number.isInteger(merged.minCompletedOrders) &&
      merged.minCompletedOrders >= 0
        ? merged.minCompletedOrders
        : null,
    sort: isSort(merged.sort) ? merged.sort : 'relevance',
  };
}

/** The filter as the API expects it: empty values are simply not sent. */
export function toSearchQuery(filter: ProviderFilter): Record<string, string | number | boolean> {
  const query: Record<string, string | number | boolean> = { domain: filter.domain };

  if (filter.providerType.length > 0) {
    query.providerType = filter.providerType;
  }
  if (filter.city.length > 0) {
    query.city = filter.city;
  }
  if (filter.subject.length > 0) {
    query.subject = filter.subject;
  }
  if (filter.grade.length > 0) {
    query.grade = filter.grade;
  }
  if (filter.keyword.length > 0) {
    query.keyword = filter.keyword;
  }
  if (filter.deliveryMode.length > 0) {
    query.deliveryMode = filter.deliveryMode;
  }
  if (filter.verifiedOnly) {
    query.verifiedOnly = true;
  }
  if (filter.minPrice !== null) {
    query.minPrice = filter.minPrice;
  }
  if (filter.maxPrice !== null) {
    query.maxPrice = filter.maxPrice;
  }
  if (filter.minRating !== null) {
    query.minRating = filter.minRating;
  }
  if (filter.minCompletedOrders !== null) {
    query.minCompletedOrders = filter.minCompletedOrders;
  }
  if (filter.sort !== 'relevance') {
    query.sort = filter.sort;
  }

  return query;
}

export function isDefaultFilter(filter: ProviderFilter): boolean {
  return JSON.stringify(normalizeFilter(filter)) === JSON.stringify(DEFAULT_FILTER);
}

/** Whether two filter objects mean the same query after normalisation. */
export function sameFilter(left: ProviderFilter, right: ProviderFilter): boolean {
  return JSON.stringify(normalizeFilter(left)) === JSON.stringify(normalizeFilter(right));
}

/** How many filters are in play: the badge on the filter button. */
export function activeFilterCount(filter: ProviderFilter): number {
  return Object.keys(toSearchQuery(filter)).filter((key) => key !== 'domain' && key !== 'sort')
    .length;
}

/** Human-readable chips, so a user can see what narrowed the list. */
export function filterSummary(filter: ProviderFilter): string[] {
  const chips: string[] = [];
  const providerType = filter.providerType;
  if (providerType !== '') {
    chips.push(`导师类型 ${CAPABILITY_LABELS[providerType]}`);
  }
  if (filter.city.length > 0) {
    chips.push(`城市 ${cityName(filter.city)}`);
  }
  if (filter.subject.length > 0) {
    chips.push(`科目 ${filter.subject}`);
  }
  if (filter.grade.length > 0) {
    chips.push(`年级 ${filter.grade}`);
  }
  if (filter.keyword.length > 0) {
    chips.push(`搜索 ${filter.keyword}`);
  }
  if (filter.deliveryMode.length > 0) {
    const modeText =
      filter.deliveryMode === 'ONLINE'
        ? '线上（不限距离）'
        : filter.deliveryMode === 'OFFLINE'
          ? '同城线下'
          : '线上+线下';
    chips.push(`距离 ${modeText}`);
  }
  if (filter.minRating !== null) {
    chips.push(`评分 ${filter.minRating} 分以上`);
  }
  if (filter.minCompletedOrders !== null) {
    chips.push(`上课 ${filter.minCompletedOrders} 人次以上`);
  }
  if (filter.verifiedOnly) {
    chips.push('仅已验证');
  }
  if (filter.minPrice !== null || filter.maxPrice !== null) {
    const min = filter.minPrice ?? 0;
    const max = filter.maxPrice;
    chips.push(max === null ? `≥ ${min / 100} 元` : `${min / 100}–${max / 100} 元`);
  }
  return chips;
}
