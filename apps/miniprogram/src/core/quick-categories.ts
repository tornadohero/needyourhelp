import type { ProviderFilter } from './filters';

/**
 * Home shortcuts into the real discovery filters.
 *
 * The API filters on taxonomy codes, so a tile carries the code the server
 * expects and the Chinese/emoji label a person recognises. "全部科目" simply
 * clears the filter. Grade tiles use a representative grade code because the
 * public filter matches one exact taxonomy term, not a prefix.
 */
export interface QuickCategory {
  label: string;
  icon: string;
  filter: Partial<ProviderFilter>;
}

export const QUICK_CATEGORIES: readonly QuickCategory[] = [
  { label: '数学', icon: '📐', filter: { subject: 'MATH' } },
  { label: '物理', icon: '⚛️', filter: { subject: 'PHYSICS' } },
  { label: '化学', icon: '🧪', filter: { subject: 'CHEMISTRY' } },
  { label: '英语', icon: '🔤', filter: { subject: 'ENGLISH' } },
  { label: '语文', icon: '📖', filter: { subject: 'CHINESE' } },
  { label: '高中', icon: '🎓', filter: { grade: 'SENIOR_3' } },
  { label: '初中', icon: '📚', filter: { grade: 'JUNIOR_3' } },
  { label: '全部科目', icon: '➕', filter: {} },
];
