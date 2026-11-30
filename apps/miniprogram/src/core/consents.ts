import type { ConsentListResponse, ConsentResponse, ConsentTypeName } from '@mentor/api-contracts';

import { formatDateTime } from './format';

/**
 * Consents (T029).
 *
 * `specs/10-privacy-and-minors.md`: consent is explicit, recorded with the policy
 * version, and **withdrawable**. A revoked row stays in the history with
 * `granted: true` and a `revokedAt`, so "is it active" is `granted && !revokedAt`
 * — never `granted` alone.
 */

const CONSENT_LABELS: Record<ConsentTypeName, string> = {
  TERMS: '服务条款',
  PRIVACY: '隐私政策',
  SENSITIVE_DATA: '敏感信息处理',
  MINOR_GUARDIAN: '未成年人监护人同意',
  MARKETING: '营销信息',
  IM_POLICY: '沟通规范',
};

export interface ConsentView {
  type: ConsentTypeName;
  label: string;
  active: boolean;
  policyVersion: string;
  /** ISO date of the grant, formatted for display. */
  grantedAt: string;
  revokedAt: string | null;
}

export function consentLabel(type: ConsentTypeName): string {
  return CONSENT_LABELS[type] ?? type;
}

/** A consent is active while it is granted and has not been withdrawn. */
export function isActive(consent: ConsentResponse): boolean {
  return consent.granted && consent.revokedAt === null;
}

export function describeConsent(consent: ConsentResponse): ConsentView {
  return {
    type: consent.consentType,
    label: consentLabel(consent.consentType),
    active: isActive(consent),
    policyVersion: consent.policyVersion,
    grantedAt: consent.grantedAt,
    revokedAt: consent.revokedAt,
  };
}

/** Newest first, so a withdrawal is visible next to what it withdrew. */
export function describeConsents(list: ConsentListResponse): ConsentView[] {
  return [...list.consents]
    .sort((left, right) => right.grantedAt.localeCompare(left.grantedAt))
    .map(describeConsent);
}

/**
 * A bare "同意 / 撤回" list looks like bookkeeping. Each row says what the
 * consent is for and what withdrawing it changes, so the action has meaning.
 * Withdrawal stays available for every type (`specs/10` §consent withdrawal);
 * "required" only explains why the service is affected.
 */
interface ConsentMeta {
  required: boolean;
  purpose: string;
  consequence: string;
}

const CONSENT_META: Record<ConsentTypeName, ConsentMeta> = {
  TERMS: {
    required: true,
    purpose: '确认服务条款与交易规则后使用平台。',
    consequence: '撤回后平台将无法继续提供预约、支付等服务。',
  },
  PRIVACY: {
    required: true,
    purpose: '说明平台如何收集、使用和保护你的个人信息。',
    consequence: '撤回后将停止基于该授权处理个人信息，相关功能不可用。',
  },
  SENSITIVE_DATA: {
    required: true,
    purpose: '涉及未成年人或敏感信息时依法单独取得授权。',
    consequence: '撤回后无法使用需要敏感信息的服务（如未成年人档案）。',
  },
  MINOR_GUARDIAN: {
    required: true,
    purpose: '监护人同意平台为未成年人建立档案并匹配服务。',
    consequence: '撤回后未成年人档案不再用于匹配，已完成订单按原规则履行。',
  },
  MARKETING: {
    required: false,
    purpose: '用于发送课程活动与新功能通知，不影响核心服务。',
    consequence: '撤回后不再发送营销消息，其他功能不受影响。',
  },
  IM_POLICY: {
    required: true,
    purpose: '沟通前确认家长与导师的信息保护与沟通规范。',
    consequence: '撤回后将无法继续使用聊天功能。',
  },
};

export interface ConsentRowView extends ConsentView {
  required: boolean;
  purpose: string;
  consequence: string;
  statusText: string;
  grantedText: string;
}

function rowFromView(view: ConsentView): ConsentRowView {
  const meta = CONSENT_META[view.type];
  return {
    ...view,
    required: meta.required,
    purpose: meta.purpose,
    consequence: meta.consequence,
    statusText: view.active ? '生效中' : '已撤回',
    grantedText: formatDateTime(view.grantedAt),
  };
}

export function describeConsentRow(consent: ConsentResponse): ConsentRowView {
  return rowFromView(describeConsent(consent));
}

/** Grouped for the management page: optional choices first, then the baseline. */
export function describeConsentRows(views: readonly ConsentView[]): ConsentRowView[] {
  return [...views]
    .sort(
      (left, right) =>
        Number(CONSENT_META[left.type].required) - Number(CONSENT_META[right.type].required) ||
        right.grantedAt.localeCompare(left.grantedAt),
    )
    .map(rowFromView);
}

export function withdrawalMessage(row: ConsentRowView): string {
  return `撤回「${row.label}」后：${row.consequence}\n确定撤回吗？`;
}
