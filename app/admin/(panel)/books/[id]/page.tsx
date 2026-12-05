import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { deleteBenefit, moveBenefit, toggleBenefit } from '@/app/admin/catalog-actions';
import { deleteBook } from '@/app/admin/books-actions';
import { deletePreview, movePreview, togglePreview } from '@/app/admin/content-actions';
import BookForm from '@/components/admin/BookForm';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { Badge, Flash, PageHeader, Thumb, type AdminSearchParams } from '@/components/admin/ui';
import { ITEM_ORDER } from '@/lib/books';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit book' };

export default async function EditBook({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: AdminSearchParams }) {
  await requireAdmin();
  const { id } = await params;
  const { saved, error } = await searchParams;

  const [book, categories] = await Promise.all([
    db.book.findUnique({
      where: { id },
      include: {
        benefits: { orderBy: ITEM_ORDER },
        previews: { orderBy: ITEM_ORDER },
        testimonials: { orderBy: ITEM_ORDER },
        _count: { select: { clicks: true } },
      },
    }),
    db.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], select: { id: true, name: true } }),
  ]);
  if (!book) notFound();
  const back = `/admin/books/${book.id}`;

  return (
    <>
      <PageHeader title={book.title} intro={`${book.published ? 'Published' : 'Draft'} · ${book._count.clicks} Selar click${book._count.clicks === 1 ? '' : 's'}`} />
      <div className="form-actions" style={{ marginBottom: 18 }}>
        {book.published && (
          <Link href={`/books/${book.slug ?? book.id}`} target="_blank" className="abtn">
            View on website
          </Link>
        )}
        <Link href="/admin/books" className="abtn">
          ← All books
        </Link>
      </div>
      <Flash saved={saved} error={error} />
      <BookForm book={book} categories={categories} />

      <div className="two-col">
        <div className="card">
          <div className="card-head">
            <h2>Benefits ({book.benefits.length})</h2>
            <Link href={`/admin/benefits/new?book=${book.id}`} className="abtn abtn-sm abtn-primary">
              + Add benefit
            </Link>
          </div>
          {book.benefits.length === 0 ? (
            <p className="muted">No benefits for this book yet. The general benefits are shown instead.</p>
          ) : (
            <ul className="rel-list">
              {book.benefits.map((b, i) => (
                <li key={b.id}>
                  <span>
                    <b>{b.title}</b> <Badge on={b.published} yes="Shown" no="Hidden" />
                  </span>
                  <span className="acts" style={{ display: 'flex', gap: 6 }}>
                    <form action={moveBenefit}>
                      <input type="hidden" name="id" value={b.id} />
                      <input type="hidden" name="back" value={back} />
                      <button className="abtn abtn-sm abtn-icon" name="dir" value="up" disabled={i === 0} aria-label={`Move ${b.title} up`}>↑</button>
                      <button className="abtn abtn-sm abtn-icon" name="dir" value="down" disabled={i === book.benefits.length - 1} aria-label={`Move ${b.title} down`}>↓</button>
                    </form>
                    <form action={toggleBenefit}>
                      <input type="hidden" name="id" value={b.id} />
                      <input type="hidden" name="back" value={back} />
                      <button className="abtn abtn-sm">{b.published ? 'Hide' : 'Show'}</button>
                    </form>
                    <Link href={`/admin/benefits/${b.id}`} className="abtn abtn-sm">Edit</Link>
                    <form action={deleteBenefit}>
                      <input type="hidden" name="id" value={b.id} />
                      <input type="hidden" name="back" value={back} />
                      <ConfirmButton message={`Delete the benefit “${b.title}”?`} className="abtn abtn-sm abtn-danger">Delete</ConfirmButton>
                    </form>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="card-head">
            <h2>Free previews ({book.previews.length})</h2>
            <Link href={`/admin/previews/new?book=${book.id}`} className="abtn abtn-sm abtn-primary">
              + Add previews
            </Link>
          </div>
          {book.previews.length === 0 ? (
            <p className="muted">No preview pages yet.</p>
          ) : (
            <ul className="rel-list">
              {book.previews.map((p, i) => (
                <li key={p.id}>
                  <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <Thumb file={p.image} alt="Preview page" /> <span>{p.description || 'Preview page'}</span> <Badge on={p.published} yes="Shown" no="Hidden" />
                  </span>
                  <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <form action={movePreview}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="back" value={back} />
                      <button className="abtn abtn-sm abtn-icon" name="dir" value="up" disabled={i === 0} aria-label="Move preview up">↑</button>
                      <button className="abtn abtn-sm abtn-icon" name="dir" value="down" disabled={i === book.previews.length - 1} aria-label="Move preview down">↓</button>
                    </form>
                    <form action={togglePreview}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="back" value={back} />
                      <button className="abtn abtn-sm">{p.published ? 'Hide' : 'Show'}</button>
                    </form>
                    <Link href={`/admin/previews/${p.id}`} className="abtn abtn-sm">Edit</Link>
                    <form action={deletePreview}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="back" value={back} />
                      <ConfirmButton message="Delete this preview image?" className="abtn abtn-sm abtn-danger">Delete</ConfirmButton>
                    </form>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Testimonials for this book ({book.testimonials.length})</h2>
          <Link href={`/admin/testimonials/new?book=${book.id}`} className="abtn abtn-sm abtn-primary">
            + Add testimonial
          </Link>
        </div>
        {book.testimonials.length === 0 ? (
          <p className="muted">No testimonials are linked to this book yet.</p>
        ) : (
          <ul className="rel-list">
            {book.testimonials.map((t) => (
              <li key={t.id}>
                <span>
                  <b>{t.name}</b> <Badge on={t.published} yes="Shown" no="Hidden" />
                </span>
                <Link href={`/admin/testimonials/${t.id}`} className="abtn abtn-sm">
                  Edit
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h2>Delete this book</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          Removes the book with its benefits and previews. Testimonials linked to it are kept (without a book) and click history is preserved. This cannot be undone.
        </p>
        <form action={deleteBook}>
          <input type="hidden" name="id" value={book.id} />
          <ConfirmButton message={`Permanently delete “${book.title}”?`} className="abtn abtn-danger">
            Delete book
          </ConfirmButton>
        </form>
      </div>
    </>
  );
}
