import Link from 'next/link';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { deleteTestimonial, moveTestimonial, toggleTestimonial } from '@/app/admin/content-actions';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { Badge, Empty, Flash, PageHeader, Thumb, type AdminSearchParams } from '@/components/admin/ui';
import { Stars } from '@/components/Blocks';
import { ITEM_ORDER } from '@/lib/books';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Testimonials' };

export default async function TestimonialsAdmin({ searchParams }: { searchParams: AdminSearchParams }) {
  await requireAdmin();
  const { saved, error } = await searchParams;
  const rows = await db.testimonial.findMany({ orderBy: ITEM_ORDER, include: { book: { select: { title: true } } } });

  return (
    <>
      <PageHeader title="Testimonials" intro="Only published testimonials appear on the website, in the order shown here." action={{ href: '/admin/testimonials/new', label: 'Add testimonial' }} />
      <Flash saved={saved} error={error} />
      {rows.length === 0 ? (
        <Empty title="No testimonials yet" text="Add a reader’s words and photo to build trust." action={{ href: '/admin/testimonials/new', label: 'Add testimonial' }} />
      ) : (
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Book</th>
                <th>Status</th>
                <th>Order</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t, i) => (
                <tr key={t.id}>
                  <td>
                    <div className="t-main">
                      <Thumb file={t.image} alt={`Photo from ${t.name}`} />
                      <div>
                        <b>
                          {t.name} {t.rating ? <Stars value={t.rating} /> : null}
                        </b>
                        <small>{t.description}</small>
                      </div>
                    </div>
                  </td>
                  <td>{t.book?.title ?? <span className="muted">–</span>}</td>
                  <td>
                    <Badge on={t.published} />
                  </td>
                  <td>
                    <form action={moveTestimonial} style={{ display: 'flex', gap: 4 }}>
                      <input type="hidden" name="id" value={t.id} />
                      <button className="abtn abtn-sm abtn-icon" name="dir" value="up" disabled={i === 0} aria-label={`Move ${t.name} up`}>↑</button>
                      <button className="abtn abtn-sm abtn-icon" name="dir" value="down" disabled={i === rows.length - 1} aria-label={`Move ${t.name} down`}>↓</button>
                    </form>
                  </td>
                  <td>
                    <div className="acts">
                      <form action={toggleTestimonial}>
                        <input type="hidden" name="id" value={t.id} />
                        <button className="abtn abtn-sm">{t.published ? 'Unpublish' : 'Publish'}</button>
                      </form>
                      <Link href={`/admin/testimonials/${t.id}`} className="abtn abtn-sm abtn-primary">
                        Edit
                      </Link>
                      <form action={deleteTestimonial}>
                        <input type="hidden" name="id" value={t.id} />
                        <ConfirmButton message={`Delete the testimonial from ${t.name}?`} className="abtn abtn-sm abtn-danger">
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
