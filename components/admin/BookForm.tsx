import Link from 'next/link';
import { saveBook } from '@/app/admin/books-actions';
import ImageField from './ImageField';

type Book = {
  id: string;
  title: string;
  slug: string | null;
  shortDescription: string;
  description: string;
  price: string;
  selarUrl: string;
  externalUrl: string | null;
  cover: string | null;
  published: boolean;
  featured: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  categoryId: string | null;
};

export default function BookForm({ book, categories }: { book?: Book; categories: { id: string; name: string }[] }) {
  return (
    <form action={saveBook}>
      {book && <input type="hidden" name="id" value={book.id} />}
      <div className="form-grid">
        <div>
          <div className="card">
            <h2>Book details</h2>
            <label className="field">
              <span className="lbl">
                Title<span className="req"> *</span>
              </span>
              <input type="text" name="title" required maxLength={150} defaultValue={book?.title ?? ''} />
            </label>
            <label className="field">
              <span className="lbl">Short description</span>
              <textarea name="shortDescription" rows={2} maxLength={300} defaultValue={book?.shortDescription ?? ''} />
              <span className="hint">Shown on book cards and in the homepage hero. Up to 300 characters.</span>
            </label>
            <label className="field">
              <span className="lbl">
                Full description<span className="req"> *</span>
              </span>
              <textarea name="description" rows={9} required maxLength={10000} defaultValue={book?.description ?? ''} />
              <span className="hint">Shown on the book’s own page. Leave a blank line between paragraphs.</span>
            </label>
            <div className="row2">
              <label className="field">
                <span className="lbl">
                  Price<span className="req"> *</span>
                </span>
                <input type="text" name="price" required maxLength={40} defaultValue={book?.price ?? ''} placeholder="₦7,500" />
                <span className="hint">Typing 7500 becomes ₦7,500. Text such as “Free” also works.</span>
              </label>
              <label className="field">
                <span className="lbl">Category</span>
                <select name="categoryId" defaultValue={book?.categoryId ?? ''}>
                  <option value="">No category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <span className="hint">
                  Manage these under <Link href="/admin/categories">Categories</Link>.
                </span>
              </label>
            </div>
          </div>

          <div className="card">
            <h2>Purchase links</h2>
            <label className="field">
              <span className="lbl">Selar purchase URL</span>
              <input type="url" name="selarUrl" maxLength={500} defaultValue={book?.selarUrl ?? ''} placeholder="https://selar.com/your-book" />
              <span className="hint">Every “Get Your Copy” button for this book opens this link. Without it the button shows “Coming soon”.</span>
            </label>
            <label className="field">
              <span className="lbl">Other purchase URL (optional)</span>
              <input type="url" name="externalUrl" maxLength={500} defaultValue={book?.externalUrl ?? ''} placeholder="https://" />
              <span className="hint">An alternative store, shown as a small link on the book page.</span>
            </label>
          </div>

          <div className="card">
            <h2>Search engine listing</h2>
            <label className="field">
              <span className="lbl">SEO title</span>
              <input type="text" name="seoTitle" maxLength={70} defaultValue={book?.seoTitle ?? ''} />
            </label>
            <label className="field">
              <span className="lbl">SEO description</span>
              <textarea name="seoDescription" rows={2} maxLength={200} defaultValue={book?.seoDescription ?? ''} />
            </label>
            <label className="field">
              <span className="lbl">URL slug</span>
              <input type="text" name="slug" maxLength={100} defaultValue={book?.slug ?? ''} placeholder="created from the title" />
              <span className="hint">The book page address: /books/your-slug. Leave blank to generate it from the title.</span>
            </label>
          </div>
        </div>

        <div>
          <div className="card">
            <h2>Cover image</h2>
            <ImageField name="cover" label="Upload cover" current={book?.cover} hint="PNG, JPG or WEBP, up to 4 MB." />
          </div>
          <div className="card">
            <h2>Visibility</h2>
            <label className="check">
              <input type="checkbox" name="published" defaultChecked={book ? book.published : true} /> Published (visible on the website)
            </label>
            <label className="check">
              <input type="checkbox" name="featured" defaultChecked={book?.featured ?? false} /> Featured on the homepage
            </label>
            <div className="form-actions" style={{ marginTop: 16 }}>
              <button type="submit" className="abtn abtn-primary">
                {book ? 'Save changes' : 'Create book'}
              </button>
              <Link href="/admin/books" className="abtn">
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
