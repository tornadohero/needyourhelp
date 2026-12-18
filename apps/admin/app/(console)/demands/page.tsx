import { ActionForm } from '../../../src/components/action-form';
import { runCommand } from '../../../src/lib/actions';
import { AdminApiError } from '../../../src/lib/http';
import { clientForSession } from '../../../src/lib/server';
import { demandRow } from '../../../src/lib/views';

/** Parent-authored demand queue (`specs/12` §Demand review workflow). */
export default async function DemandsPage() {
  const client = await clientForSession();
  if (client === null) {
    return null;
  }

  let rows: ReturnType<typeof demandRow>[] = [];
  let error = '';
  try {
    const list = await client.demands({ page: 1, pageSize: 50 });
    rows = list.items.map(demandRow);
  } catch (caught) {
    error = caught instanceof AdminApiError ? caught.message : '无法读取家教需求队列。';
  }

  return (
    <section>
      <h1>家教需求审核</h1>
      <p className="state">审核通过后导师端才可见；12 小时为处理目标，不会自动发布。</p>
      {error.length > 0 ? (
        <p className="state">{error}</p>
      ) : rows.length === 0 ? (
        <p className="state">暂无家教需求。</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>家长</th>
              <th>需求</th>
              <th>状态</th>
              <th>审核期限</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.parentName}</td>
                <td>
                  {row.cityText} · {row.gradeText} · {row.subjectText}
                  <br />
                  {row.description}
                </td>
                <td>{row.statusText}</td>
                <td>{row.dueText}</td>
                <td>
                  {row.status === 'PENDING_REVIEW' ? (
                    <>
                      <ActionForm
                        action={runCommand}
                        kind="demand.approve"
                        id={row.id}
                        fields={[{ name: 'text', label: '原因代码，如 CONTENT_OK' }]}
                        submitLabel="通过并发布"
                      />
                      <ActionForm
                        action={runCommand}
                        kind="demand.reject"
                        id={row.id}
                        fields={[{ name: 'text', label: '原因代码，如 POLICY_VIOLATION' }]}
                        submitLabel="驳回"
                      />
                    </>
                  ) : (
                    '已处理'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
