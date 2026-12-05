import Link from 'next/link';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { deleteBenefit, moveBenefit, toggleBenefit } from '@/app/admin/catalog-actions';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { Badge, Empty, Flash, PageHeader } from '@/components/admin/ui';
import { BenefitIcon } from '@/components/Blocks';
import { ITEM_ORDER } from '@/lib/books';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Benefits' };

export default async function BenefitsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; book?: string }> }) {
  await requireAdmin();
  const { saved, error, book = '' } = await searchParams;
  const [rows, books] = await Promise.all([
    db.benefit.findMany({ orderBy: ITEM_ORDER, include: { book: { select: { title: true } } } }),
    db.book.findMany({ orderBy: { title: 'asc' }, select: { id: true, title: true } }),
  ]);

  // Group by book: ordering arrows move a benefit within its own group.
  const groups: { key: string; id: string | null; title: string; items: typeof rows }[] = [{ key: 'general', id: null, title: 'General benefits (homepage)', items: [] }];
  for (const b of books) groups.push({ key: b.id, id: b.id, title: b.title, items: [] });
  for (const r of rows) (groups.find((g) => g.id === r.bookId) ?? groups[0]).items.push(r);
  const visible = groups.filter((g) => (book ? g.key === book : g.items.length > 0 || g.id === null));

  return (
    <>
      <PageHeader
        title="Benefits"
        intro="“What You’ll Gain” cards. General benefits show on the homepage; benefits tied to a book also show on that book’s page."
        action={{ href: '/admin/benefits/new', label: 'Add benefit' }}
      />
      <Flash saved={saved} error={error} />

      <form className="filters-bar" action="/admin/benefits">
        <select name="book" defaultValue={book} aria-label="Show benefits for" style={{ maxWidth: 280 }}>
          <option value="">All books</option>
          <option value="general">General only</option>
          {books.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </select>
        <button className="abtn" type="submit">
          Filter
        </button>
      </form>

      {rows.length === 0 && <Empty title="No benefits yet" text="Add the first benefit to fill the “What You’ll Gain” section." action={{ href: '/admin/benefits/new', label: 'Add benefit' }} />}

      {rows.length > 0 &&
        visible.map((g) => {
          const back = `/admin/benefits${book ? `?book=${book}` : ''}`;
          return (
            <section key={g.key}>
              <h2 className="group-title">
                {g.title} <small>({g.items.length})</small>
              </h2>
              {g.items.length === 0 ? (
                <p className="muted">No benefits here yet. <Link href={`/admin/benefits/new${g.id ? `?book=${g.id}` : ''}`} style={{ textDecoration: 'underline' }}>Add one</Link>.</p>
              ) : (
                <div className="table-wrap">
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>Benefit</th>
                        <th>Status</th>
                        <th>Order</th>
                        <th>
                          <span className="sr-only">Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {g.items.map((b, i) => (
                        <tr key={b.id}>
                          <td>
                            <div className="t-main">
                              <BenefitIcon icon={b.icon} iconImage={b.iconImage} />
                              <div>
                                <b>{b.title}</b>
                                <small>{b.description}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <Badge on={b.published} yes="Shown" no="Hidden" />
                          </td>
                          <td>
                            <form action={moveBenefit} style={{ display: 'flex', gap: 4 }}>
                              <input type="hidden" name="id" value={b.id} />
                              <input type="hidden" name="back" value={back} />
                              <button className="abtn abtn-sm abtn-icon" name="dir" value="up" disabled={i === 0} aria-label={`Move ${b.title} up`}>↑</button>
                              <button className="abtn abtn-sm abtn-icon" name="dir" value="down" disabled={i === g.items.length - 1} aria-label={`Move ${b.title} down`}>↓</button>
                            </form>
                          </td>
                          <td>
                            <div className="acts">
                              <form action={toggleBenefit}>
                                <input type="hidden" name="id" value={b.id} />
                                <input type="hidden" name="back" value={back} />
                                <button className="abtn abtn-sm">{b.published ? 'Hide' : 'Show'}</button>
                              </form>
                              <Link href={`/admin/benefits/${b.id}`} className="abtn abtn-sm abtn-primary">
                                Edit
                              </Link>
                              <form action={deleteBenefit}>
                                <input type="hidden" name="id" value={b.id} />
                                <input type="hidden" name="back" value={back} />
                                <ConfirmButton message={`Delete the benefit “${b.title}”?`} className="abtn abtn-sm abtn-danger">
                                  Delete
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
            </section>
          );
        })}
    </>
  );
}
