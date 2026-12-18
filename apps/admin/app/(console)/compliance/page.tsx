import { ActionForm } from '../../../src/components/action-form';
import { runCommand } from '../../../src/lib/actions';
import { AdminApiError } from '../../../src/lib/http';
import { clientForSession } from '../../../src/lib/server';
import { complianceRow } from '../../../src/lib/views';

/**
 * Teacher compliance review (T007/T033).
 *
 * This is deliberately separate from verification: an approved ID or diploma
 * must never be shown as permission to provide a teacher service
 * (`specs/01` §Teacher provider, `specs/06` §Teacher compliance).
 */
export default async function CompliancePage() {
  const client = await clientForSession();
  if (client === null) {
    return null;
  }

  let rows: ReturnType<typeof complianceRow>[] = [];
  let error = '';
  try {
    const list = await client.compliance({ limit: 50 });
    rows = list.items.map(complianceRow);
  } catch (caught) {
    error = caught instanceof AdminApiError ? caught.message : '无法读取教师合规队列。';
  }

  return (
    <section>
      <h1>教师合规审核</h1>
      <p className="state">身份验证通过不代表教师可以接单；这里审核的是教师能力状态。</p>
      {error.length > 0 ? (
        <p className="state">{error}</p>
      ) : rows.length === 0 ? (
        <p className="state">暂无教师合规记录。</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>导师</th>
              <th>能力</th>
              <th>合规状态</th>
              <th>限制范围</th>
              <th>处置</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.providerName}</td>
                <td>{row.capabilityText}</td>
                <td>{row.statusText}</td>
                <td>{row.restrictionText}</td>
                <td>
                  {row.canStartReview ? (
                    <ActionForm
                      action={runCommand}
                      kind="compliance.start-review"
                      id={row.id}
                      fields={[{ name: 'text', label: '原因代码，如 REVIEW_START' }]}
                      submitLabel="开始审核"
                    />
                  ) : null}
                  {row.canApprove ? (
                    <ActionForm
                      action={runCommand}
                      kind="compliance.approve"
                      id={row.id}
                      fields={[{ name: 'text', label: '原因代码，如 COMPLIANCE_OK' }]}
                      submitLabel="通过"
                    />
                  ) : null}
                  {row.canReject ? (
                    <ActionForm
                      action={runCommand}
                      kind="compliance.reject"
                      id={row.id}
                      fields={[{ name: 'text', label: '原因代码，如 NOT_ELIGIBLE' }]}
                      submitLabel="驳回"
                    />
                  ) : null}
                  {row.canSuspend ? (
                    <ActionForm
                      action={runCommand}
                      kind="compliance.suspend"
                      id={row.id}
                      fields={[{ name: 'text', label: '原因代码，如 SUSPENDED' }]}
                      submitLabel="暂停"
                      confirm="暂停后该教师能力将不可接单，确定继续？"
                    />
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
