import Link from 'next/link';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { deletePreview, movePreview, togglePreview } from '@/app/admin/content-actions';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { Badge, Empty, Flash, PageHeader, Thumb } from '@/components/admin/ui';
import { ITEM_ORDER } from '@/lib/books';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Book previews' };

export default async function PreviewsAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; book?: string }> }) {
  await requireAdmin();
  const { saved, error, book = '' } = await searchParams;
  const [rows, books] = await Promise.all([
    db.bookPreview.findMany({ orderBy: ITEM_ORDER }),
    db.book.findMany({ orderBy: { title: 'asc' }, select: { id: true, title: true } }),
  ]);
  const groups = books.map((b) => ({ ...b, items: rows.filter((r) => r.bookId === b.id) })).filter((g) => (book ? g.id === book : g.items.length > 0));
  const back = `/admin/previews${book ? `?book=${book}` : ''}`;

  return (
    <>
      <PageHeader title="Book previews" intro="Free sample pages visitors can open full size. Reorder them inside each book." action={{ href: '/admin/previews/new', label: 'Add previews' }} />
      <Flash saved={saved} error={error} />

      <form className="filters-bar" action="/admin/previews">
        <select name="book" defaultValue={book} aria-label="Show previews for" style={{ maxWidth: 280 }}>
          <option value="">All books</option>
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

      {rows.length === 0 && <Empty title="No previews yet" text="Upload page images so readers can look inside before buying." action={{ href: '/admin/previews/new', label: 'Add previews' }} />}

      {groups.map((g) => (
        <section key={g.id}>
          <h2 className="group-title">
            {g.title} <small>({g.items.length})</small>
          </h2>
          {g.items.length === 0 ? (
            <p className="muted">
              No previews for this book. <Link href={`/admin/previews/new?book=${g.id}`} style={{ textDecoration: 'underline' }}>Add some</Link>.
            </p>
          ) : (
            <div className="table-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Preview</th>
                    <th>Status</th>
                    <th>Order</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {g.items.map((p, i) => (
                    <tr key={p.id}>
                      <td>
                        <div className="t-main">
                          <Thumb file={p.image} alt="Preview page" />
                          <div>
                            <b>{p.description || 'Preview page'}</b>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge on={p.published} yes="Shown" no="Hidden" />
                      </td>
                      <td>
                        <form action={movePreview} style={{ display: 'flex', gap: 4 }}>
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="back" value={back} />
                          <button className="abtn abtn-sm abtn-icon" name="dir" value="up" disabled={i === 0} aria-label="Move up">↑</button>
                          <button className="abtn abtn-sm abtn-icon" name="dir" value="down" disabled={i === g.items.length - 1} aria-label="Move down">↓</button>
                        </form>
                      </td>
                      <td>
                        <div className="acts">
                          <form action={togglePreview}>
                            <input type="hidden" name="id" value={p.id} />
                            <input type="hidden" name="back" value={back} />
                            <button className="abtn abtn-sm">{p.published ? 'Hide' : 'Show'}</button>
                          </form>
                          <Link href={`/admin/previews/${p.id}`} className="abtn abtn-sm abtn-primary">
                            Edit
                          </Link>
                          <form action={deletePreview}>
                            <input type="hidden" name="id" value={p.id} />
                            <input type="hidden" name="back" value={back} />
                            <ConfirmButton message="Delete this preview image?" className="abtn abtn-sm abtn-danger">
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
      ))}
    </>
  );
}
