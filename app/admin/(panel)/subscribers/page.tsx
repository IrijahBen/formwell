import Link from 'next/link';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { deleteSubscriber } from '@/app/admin/inbox-actions';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { Empty, Flash, PageHeader } from '@/components/admin/ui';
import { formatDateTime } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Newsletter subscribers' };

const PAGE = 50;

export default async function SubscribersAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; q?: string; page?: string }> }) {
  await requireAdmin();
  const { saved, error, q = '', page = '1' } = await searchParams;
  const term = q.trim().slice(0, 100);
  const pageNo = Math.max(1, Math.min(10000, parseInt(page, 10) || 1));
  const where = term ? { email: { contains: term, mode: 'insensitive' as const } } : {};
  const [total, rows] = await Promise.all([
    db.newsletterSubscriber.count({ where }),
    db.newsletterSubscriber.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (pageNo - 1) * PAGE, take: PAGE }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const link = (n: number) => `/admin/subscribers?${new URLSearchParams({ ...(term ? { q: term } : {}), page: String(n) })}`;
  const back = `/admin/subscribers${term || pageNo > 1 ? `?${new URLSearchParams({ ...(term ? { q: term } : {}), ...(pageNo > 1 ? { page: String(pageNo) } : {}) })}` : ''}`;

  return (
    <>
      <PageHeader title="Newsletter subscribers" intro={`${total} ${total === 1 ? 'subscriber' : 'subscribers'}${term ? ' match your search' : ''}.`} />
      <Flash saved={saved} error={error} />

      <form className="filters-bar" action="/admin/subscribers" role="search">
        <input type="search" name="q" defaultValue={term} placeholder="Search by email" aria-label="Search by email" style={{ maxWidth: 280 }} />
        <button className="abtn" type="submit">
          Search
        </button>
        {term && (
          <Link href="/admin/subscribers" className="abtn">
            Clear
          </Link>
        )}
        <a href="/admin/subscribers/export" className="abtn" style={{ marginLeft: 'auto' }}>
          Download CSV
        </a>
      </form>

      {rows.length === 0 ? (
        <Empty title={term ? 'No subscribers match' : 'No subscribers yet'} text={term ? undefined : 'Emails collected by the website’s subscribe forms appear here.'} />
      ) : (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Email</th>
                <th>Form</th>
                <th>Subscribed</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id}>
                  <td>{s.email}</td>
                  <td>{s.source || '–'}</td>
                  <td>{formatDateTime(s.createdAt)}</td>
                  <td>
                    <div className="acts">
                      <form action={deleteSubscriber}>
                        <input type="hidden" name="id" value={s.id} />
                        <input type="hidden" name="back" value={back} />
                        <ConfirmButton message={`Remove ${s.email} from the list?`} className="abtn abtn-sm abtn-danger">
                          Remove
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav className="pager" aria-label="Pages">
          {pageNo > 1 && (
            <Link href={link(pageNo - 1)} className="abtn">
              ← Newer
            </Link>
          )}
          <span className="muted" style={{ alignSelf: 'center' }}>
            Page {pageNo} of {pages}
          </span>
          {pageNo < pages && (
            <Link href={link(pageNo + 1)} className="abtn">
              Older →
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
