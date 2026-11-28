import { phoneNumberNotAllowed, wechatRequiresPayment } from './messaging.errors';

/**
 * Off-platform contact details are the classic way to take a transaction
 * outside the platform (`specs/01-business-rules.md` §Contact information).
 *
 * This gate runs before the transport sees the message: a rejected body is
 * never delivered, so no reference and no content are written anywhere. Phone
 * numbers are always refused; a WeChat id is allowed only once the two
 * counterparties have an order whose payment actually succeeded — an unpaid
 * order is not enough.
 */

/** `1[3-9]xxxxxxxxx`, with or without `+86`, spaces, dashes or dots. */
const PHONE_NUMBER_PATTERNS: readonly RegExp[] = [
  /(?<!\d)(?:\+?86[\s.-]?)?1[3-9]\d{9}(?!\d)/,
  /(?<!\d)(?:\+?86[\s.-]?)?1[3-9]\d[\s.-]\d{4}[\s.-]\d{4}(?!\d)/,
];

/** `wxid_…`, or a WeChat keyword followed by an actual id (not just a mention). */
const WECHAT_ID_PATTERNS: readonly RegExp[] = [
  /\bwxid_[A-Za-z0-9_-]{4,20}\b/i,
  /(?:微信号|微信|weixin|wechat|v信|薇信|vx)(?:\s*(?:号|是|为|id)*\s*[:：]?)\s*[A-Za-z][A-Za-z0-9_-]{3,19}/i,
];

export function containsPhoneNumber(body: string): boolean {
  return PHONE_NUMBER_PATTERNS.some((pattern) => pattern.test(body));
}

export function containsWeChatId(body: string): boolean {
  return WECHAT_ID_PATTERNS.some((pattern) => pattern.test(body));
}

export function assertContactInfoAllowed(body: string, options: { wechatAllowed: boolean }): void {
  if (containsPhoneNumber(body)) {
    throw phoneNumberNotAllowed();
  }
  if (!options.wechatAllowed && containsWeChatId(body)) {
    throw wechatRequiresPayment();
  }
}
