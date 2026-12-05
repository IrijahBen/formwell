import Link from 'next/link';
import { PageHeader } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/auth';
import { formatDateTime } from '@/lib/format';
import { getDashboardStats } from '@/lib/stats';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard' };

export default async function Dashboard() {
  await requireAdmin();
  const s = await getDashboardStats();
  const maxDay = Math.max(1, ...s.daily.map((d) => d.count));
  const maxBook = Math.max(1, ...s.topBooks.map((b) => b.count));
  const maxPlace = Math.max(1, ...s.byPlacement.map((b) => b.count));

  const cards: { label: string; value: number; href: string; alert?: boolean }[] = [
    { label: 'Total books', value: s.books, href: '/admin/books' },
    { label: 'Published books', value: s.published, href: '/admin/books?status=published' },
    { label: 'Draft books', value: s.drafts, href: '/admin/books?status=draft' },
    { label: 'Featured books', value: s.featured, href: '/admin/books?status=featured' },
    { label: 'Categories', value: s.categories, href: '/admin/categories' },
    { label: 'Testimonials', value: s.testimonials, href: '/admin/testimonials' },
    { label: 'Published testimonials', value: s.publishedTestimonials, href: '/admin/testimonials' },
    { label: 'Newsletter subscribers', value: s.subscribers, href: '/admin/subscribers' },
    { label: 'Unread messages', value: s.unread, href: '/admin/messages', alert: s.unread > 0 },
  ];

  return (
    <>
      <PageHeader title="Dashboard" intro="An overview of your books, content and audience." action={{ href: '/admin/books/new', label: 'Add book' }} />

      <div className="stats">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`stat${c.alert ? ' is-alert' : ''}`}>
            <b>{c.value}</b>
            <span>{c.label}</span>
          </Link>
        ))}
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Selar button clicks</h2>
          <span className="muted">Outbound clicks only. Completed purchases happen on Selar and are not tracked here.</span>
        </div>
        <div className="stats" style={{ marginBottom: 18 }}>
          <div className="stat">
            <b>{s.clicks.total}</b>
            <span>All time</span>
          </div>
          <div className="stat">
            <b>{s.clicks.last30}</b>
            <span>Last 30 days</span>
          </div>
          <div className="stat">
            <b>{s.clicks.last7}</b>
            <span>Last 7 days</span>
          </div>
        </div>
        <h3 style={{ fontSize: 15, marginBottom: 4 }}>Clicks per day (last 14 days)</h3>
        <div className="chart-bars" role="img" aria-label="Bar chart of Selar clicks per day for the last 14 days">
          {s.daily.map((d) => (
            <div key={d.day} title={`${d.day}: ${d.count} click${d.count === 1 ? '' : 's'}`}>
              <i style={{ height: `calc((100% - 16px) * ${d.count / maxDay})` }} />
              <span>{d.day.slice(8)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <h2>Top books by clicks</h2>
          {s.topBooks.length === 0 ? (
            <p className="muted">No clicks recorded yet.</p>
          ) : (
            <ul className="rank">
              {s.topBooks.map((b) => (
                <li key={b.title}>
                  <span>{b.title}</span>
                  <b>{b.count}</b>
                  <span className="bar">
                    <i style={{ width: `${(b.count / maxBook) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card">
          <h2>Clicks by button</h2>
          {s.byPlacement.length === 0 ? (
            <p className="muted">No clicks recorded yet.</p>
          ) : (
            <ul className="rank">
              {s.byPlacement.map((b) => (
                <li key={b.placement}>
                  <span>{b.placement}</span>
                  <b>{b.count}</b>
                  <span className="bar">
                    <i style={{ width: `${(b.count / maxPlace) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card">
        <h2>Latest clicks</h2>
        {s.recent.length === 0 ? (
          <p className="muted">Nothing yet. Clicks appear here when visitors press “Get Your Copy”.</p>
        ) : (
          <div className="table-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Page</th>
                  <th>Button</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {s.recent.map((r) => (
                  <tr key={r.id}>
                    <td>{r.bookTitle}</td>
                    <td>{r.sourcePage}</td>
                    <td>{r.placement || '–'}</td>
                    <td>{formatDateTime(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
