import Link from 'next/link';
import { saveTestimonial } from '@/app/admin/content-actions';
import ImageField from './ImageField';

type T = { id: string; name: string; description: string; image: string | null; rating: number | null; bookId: string | null; published: boolean };

export default function TestimonialForm({ testimonial, books, defaultBookId }: { testimonial?: T; books: { id: string; title: string }[]; defaultBookId?: string }) {
  return (
    <form action={saveTestimonial}>
      {testimonial && <input type="hidden" name="id" value={testimonial.id} />}
      <div className="form-grid">
        <div className="card">
          <label className="field">
            <span className="lbl">
              Customer name<span className="req"> *</span>
            </span>
            <input type="text" name="name" required maxLength={100} defaultValue={testimonial?.name ?? ''} placeholder="Amaka O." />
          </label>
          <label className="field">
            <span className="lbl">
              Testimonial<span className="req"> *</span>
            </span>
            <textarea name="description" rows={6} required maxLength={1500} defaultValue={testimonial?.description ?? ''} />
          </label>
          <div className="row2">
            <label className="field">
              <span className="lbl">Book</span>
              <select name="bookId" defaultValue={testimonial?.bookId ?? defaultBookId ?? ''}>
                <option value="">Not tied to a book</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
              <span className="hint">Shown on that book’s page and labelled on the homepage.</span>
            </label>
            <label className="field">
              <span className="lbl">Rating (optional)</span>
              <select name="rating" defaultValue={testimonial?.rating ? String(testimonial.rating) : ''}>
                <option value="">No rating</option>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {'★'.repeat(n)} ({n})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div>
          <div className="card">
            <h2>Photo</h2>
            <ImageField name="image" label="Customer photo or testimonial image" current={testimonial?.image} removeName="removeImage" hint="PNG, JPG or WEBP, up to 4 MB. Optional." />
          </div>
          <div className="card">
            <label className="check">
              <input type="checkbox" name="published" defaultChecked={testimonial ? testimonial.published : true} /> Published (visible on the website)
            </label>
            <div className="form-actions" style={{ marginTop: 14 }}>
              <button className="abtn abtn-primary" type="submit">
                {testimonial ? 'Save changes' : 'Add testimonial'}
              </button>
              <Link href="/admin/testimonials" className="abtn">
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
