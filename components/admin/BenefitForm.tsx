import Link from 'next/link';
import { saveBenefit } from '@/app/admin/catalog-actions';
import { ICONS } from '@/lib/icons';
import ImageField from './ImageField';

type Benefit = { id: string; title: string; description: string; icon: string; iconImage: string | null; bookId: string | null; published: boolean };

export default function BenefitForm({ benefit, books, defaultBookId }: { benefit?: Benefit; books: { id: string; title: string }[]; defaultBookId?: string }) {
  const icon = benefit?.icon ?? 'star';
  return (
    <form action={saveBenefit} className="card" style={{ maxWidth: 760 }}>
      {benefit && <input type="hidden" name="id" value={benefit.id} />}
      <label className="field">
        <span className="lbl">
          Title<span className="req"> *</span>
        </span>
        <input type="text" name="title" required maxLength={80} defaultValue={benefit?.title ?? ''} placeholder="Personal Growth" />
      </label>
      <label className="field">
        <span className="lbl">
          Short description<span className="req"> *</span>
        </span>
        <textarea name="description" rows={3} required maxLength={300} defaultValue={benefit?.description ?? ''} />
      </label>

      <fieldset className="fieldset">
        <legend className="lbl">Icon</legend>
        <div className="icon-picker" role="radiogroup" aria-label="Choose an icon">
          {Object.entries(ICONS).map(([key, v]) => (
            <label key={key}>
              <input type="radio" name="icon" value={key} defaultChecked={icon === key} />
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: v.svg }} />
              {v.label}
            </label>
          ))}
        </div>
        <ImageField name="iconImage" label="…or upload your own icon (replaces the one above)" current={benefit?.iconImage} removeName="removeIconImage" hint="Small square PNG, JPG or WEBP." />
      </fieldset>

      <label className="field">
        <span className="lbl">Book</span>
        <select name="bookId" defaultValue={benefit?.bookId ?? defaultBookId ?? ''}>
          <option value="">General (homepage, for the featured book)</option>
          {books.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title}
            </option>
          ))}
        </select>
        <span className="hint">A benefit tied to a book also appears on that book’s page.</span>
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={benefit ? benefit.published : true} /> Published (visible on the website)
      </label>
      <div className="form-actions" style={{ marginTop: 14 }}>
        <button className="abtn abtn-primary" type="submit">
          {benefit ? 'Save changes' : 'Add benefit'}
        </button>
        <Link href="/admin/benefits" className="abtn">
          Cancel
        </Link>
      </div>
    </form>
  );
}
