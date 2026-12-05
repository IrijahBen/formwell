import Link from 'next/link';
import { savePreview } from '@/app/admin/content-actions';
import ImageField from './ImageField';

type P = { id: string; image: string; description: string; bookId: string; published: boolean };

export default function PreviewForm({ preview, books, defaultBookId }: { preview?: P; books: { id: string; title: string }[]; defaultBookId?: string }) {
  return (
    <form action={savePreview} className="card" style={{ maxWidth: 720 }}>
      {preview && <input type="hidden" name="id" value={preview.id} />}
      <label className="field">
        <span className="lbl">
          Book<span className="req"> *</span>
        </span>
        <select name="bookId" required defaultValue={preview?.bookId ?? defaultBookId ?? ''}>
          <option value="" disabled>
            Choose a book
          </option>
          {books.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </select>
      </label>
      {preview ? (
        <ImageField name="image" label="Preview image" current={preview.image} hint="Choose a file only if you want to replace the current image." />
      ) : (
        <ImageField name="images" label="Preview images" multiple required maxFiles={3} hint="Up to 3 images per upload (PNG, JPG or WEBP, 4 MB combined). Each becomes its own preview." />
      )}
      <label className="field">
        <span className="lbl">Short description (optional)</span>
        <input type="text" name="description" maxLength={200} defaultValue={preview?.description ?? ''} placeholder="e.g. Chapter one, page one" />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={preview ? preview.published : true} /> Published (visible on the website)
      </label>
      <div className="form-actions" style={{ marginTop: 14 }}>
        <button className="abtn abtn-primary" type="submit">
          {preview ? 'Save changes' : 'Upload'}
        </button>
        <Link href="/admin/previews" className="abtn">
          Cancel
        </Link>
      </div>
    </form>
  );
}
