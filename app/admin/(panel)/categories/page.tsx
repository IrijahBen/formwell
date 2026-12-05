import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { deleteCategory, moveCategory, saveCategory, toggleCategory } from '@/app/admin/catalog-actions';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { Badge, Empty, Flash, PageHeader, type AdminSearchParams } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Categories' };

export default async function CategoriesAdmin({ searchParams }: { searchParams: AdminSearchParams }) {
  await requireAdmin();
  const { saved, error } = await searchParams;
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { books: true } } },
  });

  return (
    <>
      <PageHeader title="Categories" intro="Books are grouped by category on the Books page. Deleting a category never deletes its books; they simply become uncategorised." />
      <Flash saved={saved} error={error} />

      <div className="card">
        <h2>Add a category</h2>
        <form action={saveCategory} className="inline-form">
          <label className="sr-only" htmlFor="new-cat">
            Category name
          </label>
          <input id="new-cat" type="text" name="name" required maxLength={60} placeholder="e.g. Personal Development" />
          <button className="abtn abtn-primary" type="submit">
            Add category
          </button>
        </form>
      </div>

      {categories.length === 0 ? (
        <Empty title="No categories yet" text="Create one above, then assign books to it from the book form." />
      ) : (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Name</th>
                <th>Books</th>
                <th>Status</th>
                <th>Order</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c, i) => (
                <tr key={c.id}>
                  <td>
                    <details className="edit">
                      <summary>
                        <b style={{ color: 'var(--a-ink)' }}>{c.name}</b> <span className="muted">/{c.slug}</span>
                      </summary>
                      <form action={saveCategory} className="inline-form">
                        <input type="hidden" name="id" value={c.id} />
                        <label className="sr-only" htmlFor={`cat-${c.id}`}>
                          Rename {c.name}
                        </label>
                        <input id={`cat-${c.id}`} type="text" name="name" required maxLength={60} defaultValue={c.name} />
                        <label className="check">
                          <input type="checkbox" name="published" defaultChecked={c.published} /> Visible
                        </label>
                        <button className="abtn abtn-sm abtn-primary" type="submit">
                          Save
                        </button>
                      </form>
                    </details>
                  </td>
                  <td>{c._count.books}</td>
                  <td>
                    <Badge on={c.published} yes="Visible" no="Hidden" />
                  </td>
                  <td>
                    <form action={moveCategory} style={{ display: 'flex', gap: 4 }}>
                      <input type="hidden" name="id" value={c.id} />
                      <button className="abtn abtn-sm abtn-icon" name="dir" value="up" disabled={i === 0} aria-label={`Move ${c.name} up`}>↑</button>
                      <button className="abtn abtn-sm abtn-icon" name="dir" value="down" disabled={i === categories.length - 1} aria-label={`Move ${c.name} down`}>↓</button>
                    </form>
                  </td>
                  <td>
                    <div className="acts">
                      <form action={toggleCategory}>
                        <input type="hidden" name="id" value={c.id} />
                        <button className="abtn abtn-sm">{c.published ? 'Hide' : 'Show'}</button>
                      </form>
                      <form action={deleteCategory}>
                        <input type="hidden" name="id" value={c.id} />
                        <ConfirmButton
                          message={`Delete the category “${c.name}”? ${c._count.books > 0 ? `Its ${c._count.books} book(s) will be kept without a category.` : ''}`}
                          className="abtn abtn-sm abtn-danger"
                        >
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
