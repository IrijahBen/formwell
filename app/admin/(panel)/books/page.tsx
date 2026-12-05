import Link from 'next/link';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { deleteBook, moveBook, toggleBook, toggleFeatured } from '@/app/admin/books-actions';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { Badge, Empty, Flash, PageHeader, Thumb } from '@/components/admin/ui';
import { BOOK_ORDER } from '@/lib/books';
import { slugify } from '@/lib/slug';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Books' };

type SP = Promise<{ saved?: string; error?: string; q?: string; status?: string; category?: string }>;

/** Gives books created before slugs existed a slug (runs only while some are missing). */
async function backfillSlugs() {
  const missing = await db.book.findMany({ where: { slug: null }, select: { id: true, title: true } });
  for (const b of missing) {
    let slug = slugify(b.title) || 'book';
    for (let i = 2; await db.book.findUnique({ where: { slug }, select: { id: true } }); i++) slug = `${slugify(b.title) || 'book'}-${i}`;
    await db.book.update({ where: { id: b.id }, data: { slug } });
  }
}

export default async function BooksAdmin({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  const { saved, error, q = '', status = '', category = '' } = await searchParams;
  await backfillSlugs();

  const term = q.trim().slice(0, 80);
  const filtered = Boolean(term || status || category);
  const [books, categories] = await Promise.all([
    db.book.findMany({
      where: {
        ...(term ? { OR: [{ title: { contains: term, mode: 'insensitive' as const } }, { shortDescription: { contains: term, mode: 'insensitive' as const } }] } : {}),
        ...(status === 'published' ? { published: true } : status === 'draft' ? { published: false } : status === 'featured' ? { featured: true } : {}),
        ...(category === 'none' ? { categoryId: null } : category ? { categoryId: category } : {}),
      },
      orderBy: BOOK_ORDER,
      select: {
        id: true, title: true, slug: true, price: true, cover: true, published: true, featured: true, selarUrl: true, shortDescription: true,
        category: { select: { name: true } },
        _count: { select: { clicks: true } },
      },
    }),
    db.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], select: { id: true, name: true } }),
  ]);
  const here = '/admin/books';

  return (
    <>
      <PageHeader
        title="Books"
        intro="Add books, set their Selar links and choose what appears on the homepage. If no book is featured, the homepage shows your latest three."
        action={{ href: '/admin/books/new', label: 'Add book' }}
      />
      <Flash saved={saved} error={error} />

      <form className="filters-bar" action="/admin/books" role="search">
        <input type="search" name="q" defaultValue={term} placeholder="Search books" style={{ maxWidth: 260 }} aria-label="Search books" />
        <select name="status" defaultValue={status} aria-label="Status" style={{ maxWidth: 170 }}>
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="featured">Featured</option>
        </select>
        <select name="category" defaultValue={category} aria-label="Category" style={{ maxWidth: 200 }}>
          <option value="">All categories</option>
          <option value="none">No category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button className="abtn" type="submit">
          Filter
        </button>
        {filtered && (
          <Link href="/admin/books" className="abtn">
            Clear
          </Link>
        )}
      </form>

      {books.length === 0 ? (
        filtered ? (
          <Empty title="No books match" text="Try different filters." action={{ href: '/admin/books', label: 'Clear filters' }} />
        ) : (
          <Empty title="No books yet" text="Add your first book to get started." action={{ href: '/admin/books/new', label: 'Add book' }} />
        )
      ) : (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Book</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Clicks</th>
                <th>Order</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {books.map((b, i) => (
                <tr key={b.id}>
                  <td>
                    <div className="t-main">
                      <Thumb file={b.cover} alt={`${b.title} cover`} />
                      <div>
                        <b>{b.title}</b>
                        <small>{b.selarUrl ? b.selarUrl.replace(/^https:\/\//, '') : 'No Selar link yet'}</small>
                      </div>
                    </div>
                  </td>
                  <td>{b.category?.name ?? <span className="muted">–</span>}</td>
                  <td>{b.price || '–'}</td>
                  <td>
                    <Badge on={b.published} />{' '}
                    {b.featured && <span className="badge badge-star">★ Featured</span>}
                  </td>
                  <td>{b._count.clicks}</td>
                  <td>
                    {filtered ? (
                      <span className="muted" title="Clear the filters to reorder">–</span>
                    ) : (
                      <form action={moveBook} style={{ display: 'flex', gap: 4 }}>
                        <input type="hidden" name="id" value={b.id} />
                        <input type="hidden" name="back" value={here} />
                        <button className="abtn abtn-sm abtn-icon" name="dir" value="up" disabled={i === 0} aria-label={`Move ${b.title} up`}>↑</button>
                        <button className="abtn abtn-sm abtn-icon" name="dir" value="down" disabled={i === books.length - 1} aria-label={`Move ${b.title} down`}>↓</button>
                      </form>
                    )}
                  </td>
                  <td>
                    <div className="acts">
                      <form action={toggleBook}>
                        <input type="hidden" name="id" value={b.id} />
                        <input type="hidden" name="back" value={here} />
                        <button className="abtn abtn-sm">{b.published ? 'Unpublish' : 'Publish'}</button>
                      </form>
                      <form action={toggleFeatured}>
                        <input type="hidden" name="id" value={b.id} />
                        <input type="hidden" name="back" value={here} />
                        <button className="abtn abtn-sm">{b.featured ? 'Unfeature' : 'Feature'}</button>
                      </form>
                      <Link href={`/admin/books/${b.id}`} className="abtn abtn-sm abtn-primary">
                        Edit
                      </Link>
                      <form action={deleteBook}>
                        <input type="hidden" name="id" value={b.id} />
                        <ConfirmButton message={`Permanently delete “${b.title}” and its benefits and previews?`} className="abtn abtn-sm abtn-danger">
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
    </>
  );
}
