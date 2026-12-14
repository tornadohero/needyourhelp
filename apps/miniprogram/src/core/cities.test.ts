import { describe, expect, it } from 'vitest';

import {
  CITY_OPTIONS,
  cityPickerCodeAt,
  cityPickerIndexForCode,
  cityPickerLabels,
  cityChoices,
  cityCodeAt,
  cityIndexOf,
  cityInputText,
  cityLabels,
  cityName,
  searchCities,
} from './cities';

describe('cityName', () => {
  it('answers the Chinese name the platform seeds', () => {
    expect(cityName('BEIJING')).toBe('北京');
    expect(cityName('SHANGHAI')).toBe('上海');
    expect(cityName('beijing')).toBe('北京');
  });

  it('knows cities all over the country, not just the seeded five', () => {
    expect(cityName('CHENGDU')).toBe('成都');
    expect(cityName('HAERBIN')).toBe('哈尔滨');
    expect(cityName('WULUMUQI')).toBe('乌鲁木齐');
    expect(cityName('LASA')).toBe('拉萨');
  });

  it('says 未标注城市 when there is no code, and never hides an unknown one', () => {
    expect(cityName(null)).toBe('未标注城市');
    expect(cityName('')).toBe('未标注城市');
    expect(cityName('MADE_UP_CITY')).toBe('MADE_UP_CITY');
  });

  it('keeps the input empty for an unset city so the placeholder shows', () => {
    expect(cityInputText('')).toBe('');
    expect(cityInputText('CHENGDU')).toBe('成都');
  });
});

describe('national city list', () => {
  it('covers every prefecture-level division plus the municipalities', () => {
    expect(cityChoices().length).toBeGreaterThan(300);
    expect(cityName('CHONGQING')).toBe('重庆');
    expect(cityName('TIANJIN')).toBe('天津');
    expect(cityName('HONGKONG')).toBe('香港');
  });

  it('keeps the first seeded codes intact for existing profiles', () => {
    expect(cityLabels()[0]).toBe('不限城市');
    expect(cityLabels()[1]).toBe('北京');
    expect(cityCodeAt(1)).toBe('BEIJING');
    expect(cityIndexOf('BEIJING')).toBe(1);
  });

  it('uses unique codes the server DTO accepts', () => {
    const codes = CITY_OPTIONS.map((option) => option.code);
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) {
      expect(code).toMatch(/^[A-Z0-9_-]*$/);
      expect(code.length).toBeLessThanOrEqual(32);
    }
  });
});

describe('picker helpers', () => {
  it('pairs labels and codes by index, so the sheet and the query stay in sync', () => {
    const labels = cityLabels();
    expect(labels).toHaveLength(CITY_OPTIONS.length);
    expect(cityCodeAt(1)).toBe('BEIJING');
  });

  it('falls back to 不限 for an unknown or empty code', () => {
    expect(cityIndexOf('MADE_UP_CITY')).toBe(0);
    expect(cityIndexOf('')).toBe(0);
    expect(cityCodeAt(0)).toBe('');
    expect(cityCodeAt(99_999)).toBe('');
  });
});

describe('searchCities', () => {
  it('finds the same city by name, pinyin, code or province', () => {
    for (const query of ['成都', 'chengdu', 'CHENGDU', '四川']) {
      expect(searchCities(query).some((option) => option.code === 'CHENGDU')).toBe(true);
    }
  });

  it('ranks exact and prefix matches first', () => {
    expect(searchCities('beij')[0]?.code).toBe('BEIJING');
    expect(searchCities('北京')[0]?.code).toBe('BEIJING');
  });

  it('stays bounded and never offers the 不限 placeholder', () => {
    expect(searchCities('')).toHaveLength(8);
    expect(searchCities('').every((option) => option.code !== '')).toBe(true);
    expect(searchCities('there-is-no-such-city')).toEqual([]);
  });
});

describe('city picker', () => {
  it('shows Chinese names only, with a 不填写 row first', () => {
    const labels = cityPickerLabels();
    expect(labels[0]).toBe('不填写');
    expect(labels).toContain('北京');
    expect(labels).toContain('成都');
    expect(labels.some((label) => /^[A-Z]+$/.test(label))).toBe(false);
    expect(labels.some((label) => /[a-z]/.test(label))).toBe(false);
  });

  it('maps a picked Chinese label back to the code the API expects', () => {
    const index = cityPickerIndexForCode('BEIJING');
    expect(cityPickerLabels()[index]).toBe('北京');
    expect(cityPickerCodeAt(index)).toBe('BEIJING');
    expect(cityPickerCodeAt(0)).toBe('');
    expect(cityPickerIndexForCode('')).toBe(0);
    expect(cityPickerIndexForCode('UNKNOWN')).toBe(0);
  });
});
