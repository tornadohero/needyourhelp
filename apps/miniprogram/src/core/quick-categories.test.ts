import { describe, expect, it } from 'vitest';

import { DEFAULT_FILTER, normalizeFilter } from './filters';
import { QUICK_CATEGORIES } from './quick-categories';

describe('home quick categories', () => {
  it('offers the eight shortcuts from the home design', () => {
    expect(QUICK_CATEGORIES.map((category) => category.label)).toEqual([
      '小学',
      '初中',
      '高中',
      '数学',
      '物理',
      '化学',
      '英语',
      '全部科目',
    ]);
  });

  it('produces filters the discovery screen can send as-is', () => {
    for (const category of QUICK_CATEGORIES) {
      const filter = normalizeFilter({ ...DEFAULT_FILTER, ...category.filter });
      expect(filter.domain).toBe('TUTORING');
      expect(() => normalizeFilter(filter)).not.toThrow();
    }
    expect(normalizeFilter({ ...DEFAULT_FILTER, ...QUICK_CATEGORIES[0]?.filter }).grade).toBe(
      'PRIMARY_3',
    );
    expect(normalizeFilter({ ...DEFAULT_FILTER, ...QUICK_CATEGORIES[3]?.filter }).subject).toBe(
      'MATH',
    );
    expect(normalizeFilter({ ...DEFAULT_FILTER, ...QUICK_CATEGORIES[7]?.filter }).subject).toBe('');
  });
});
