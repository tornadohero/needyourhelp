import { describe, expect, it } from 'vitest';

import {
  assertContactInfoAllowed,
  containsPhoneNumber,
  containsWeChatId,
} from '../../../src/modules/messaging/domain/contact-info-policy';

describe('contact info policy', () => {
  it('lets ordinary chat through, including order numbers and a bare mention of WeChat', () => {
    const ordinary = [
      '你好，周六下午方便吗？',
      '订单号 20261128001 已经核对过了。',
      '我在微信上看到过这个课程。',
      '这个表情很好玩',
    ];
    for (const body of ordinary) {
      expect(containsPhoneNumber(body)).toBe(false);
      expect(containsWeChatId(body)).toBe(false);
      expect(() => assertContactInfoAllowed(body, { wechatAllowed: false })).not.toThrow();
    }
  });

  it('spots phone numbers with or without +86, spaces and dashes', () => {
    for (const body of [
      '我的手机号是 13800138000',
      '电话 138 0013 8000',
      '138-0013-8000',
      '138.0013.8000',
      '+86 13912345678',
    ]) {
      expect(containsPhoneNumber(body)).toBe(true);
      // A paid order never makes a phone number acceptable.
      expect(() => assertContactInfoAllowed(body, { wechatAllowed: true })).toThrowError(
        expect.objectContaining({ code: 'PHONE_NUMBER_NOT_ALLOWED' }),
      );
    }
  });

  it('spots WeChat ids before payment', () => {
    for (const body of [
      '微信: abc12345',
      'wxid_mango_2026',
      '加我vx：green_tea',
      'wechat: hello_2024',
      'wechat id: hello_2024',
      '我的微信是 sunny2026',
      '微信是：abc12345',
    ]) {
      expect(containsWeChatId(body)).toBe(true);
      expect(() => assertContactInfoAllowed(body, { wechatAllowed: false })).toThrowError(
        expect.objectContaining({ code: 'WECHAT_REQUIRES_PAYMENT' }),
      );
    }
  });

  it('allows a WeChat id only once a paid order exists', () => {
    expect(() => assertContactInfoAllowed('微信: abc12345', { wechatAllowed: true })).not.toThrow();
  });
});
