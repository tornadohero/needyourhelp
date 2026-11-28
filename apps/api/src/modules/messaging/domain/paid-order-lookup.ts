/**
 * "Paid" is a server-side fact: a succeeded payment on an order that has not
 * been cancelled or refunded. The messaging context only asks the question;
 * the orders/payments adapters own the data (`AGENTS.md` §6).
 */
export const PAID_ORDER_LOOKUP = Symbol('PAID_ORDER_LOOKUP');

export const PAID_ORDER_STATUSES = [
  'PAID',
  'CONFIRMED',
  'IN_PROGRESS',
  'COMPLETED',
  'REFUND_PENDING',
  'DISPUTED',
] as const;

export interface PaidOrderLookup {
  /** Has the buyer paid the provider at least once, for any service? */
  hasPaidOrder(buyerUserId: string, providerUserId: string): Promise<boolean>;
}
