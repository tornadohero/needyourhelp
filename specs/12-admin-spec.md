# Admin and Operations Spec

## Admin principles

- Least privilege.
- Every mutation audited.
- No silent data edits.
- Dangerous operations require confirmation.
- Financial operations require reason.
- Identity-document access is logged.
- Search results are minimized by role.

## Provider review workflow

Queue:
- newest first
- risk flags first
- incomplete cases

Review:
- profile
- identity verification result
- education evidence
- teacher compliance if applicable
- service content
- public visibility

Actions:
- approve
- reject
- request resubmission
- restrict
- suspend

## Demand review workflow

- Queue shows `PENDING_REVIEW` demands sorted by `reviewDueAt` (target 12h).
- Approve publishes the demand to eligible providers; reject keeps it private.
- Approve/reject require a reason code, write an audit entry, and never expose
  internal notes to the parent or providers.
- The 12h value is a service target shown to the parent, not an auto-approval.

## Order operations

Admin can:
- view
- investigate
- cancel when policy permits
- initiate refund when authorized
- mark dispute
- view payment reconciliation

Admin cannot directly mutate `PAID` to `COMPLETED` without an explicit audited operational command.

## Moderation

Report categories:
- fraud
- harassment
- inappropriate content
- off-platform transaction
- fake credentials
- unsafe behavior
- payment issue
- other

## Audit

Audit every:
- role change
- provider decision
- verification decision
- service publication override
- refund
- settlement
- moderation action
- platform rule publication
- feature flag production change
