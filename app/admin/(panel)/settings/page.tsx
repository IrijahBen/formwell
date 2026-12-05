import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { saveSettings } from '@/app/admin/settings-actions';
import ImageField from '@/components/admin/ImageField';
import { Flash, PageHeader, type AdminSearchParams } from '@/components/admin/ui';
import { BOOK_ORDER } from '@/lib/books';
import { DEFAULTS, getSettings, type TextKey } from '@/lib/settings';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Website settings' };

export default async function SettingsAdmin({ searchParams }: { searchParams: AdminSearchParams }) {
  await requireAdmin();
  const { saved, error } = await searchParams;
  const [s, books] = await Promise.all([getSettings(), db.book.findMany({ where: { published: true }, orderBy: BOOK_ORDER, select: { id: true, title: true } })]);

  const text = (key: TextKey, label: string, opts: { long?: boolean; rows?: number; hint?: string; type?: string; optional?: boolean; max?: number } = {}) => (
    <label className="field" key={key}>
      <span className="lbl">
        {label}
        {opts.optional && <span className="muted"> (optional)</span>}
      </span>
      {opts.long ? (
        <textarea name={key} rows={opts.rows ?? 3} maxLength={opts.max ?? 2000} defaultValue={s[key]} placeholder={DEFAULTS[key]} />
      ) : (
        <input type={opts.type ?? 'text'} name={key} maxLength={opts.max ?? 200} defaultValue={s[key]} placeholder={DEFAULTS[key]} />
      )}
      {opts.hint && <span className="hint">{opts.hint}</span>}
    </label>
  );

  return (
    <>
      <PageHeader title="Website settings" intro="Everything here updates the public website as soon as you save." />
      <Flash saved={saved} error={error} />

      <form action={saveSettings}>
        <div className="card">
          <h2>General</h2>
          {text('siteName', 'Website name', { hint: 'Shown as text in the header and footer.' })}
        </div>

        <div className="card">
          <h2>Homepage hero</h2>
          <label className="field">
            <span className="lbl">Featured book</span>
            <select name="heroBookId" defaultValue={s.heroBookId ?? ''}>
              <option value="">Automatic (first featured book)</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
            <span className="hint">Its cover, price and Selar link power the hero, “Why read” and call-to-action sections.</span>
          </label>
          {text('heroEyebrow', 'Small intro text')}
          {text('heroHeadline', 'Headline')}
          {text('heroDescription', 'Description', { long: true, optional: true, rows: 3, hint: 'Leave blank to use the featured book’s short description.' })}
          <div className="row2">
            {text('heroCtaText', 'Main button text', { hint: 'Opens the featured book on Selar.' })}
            {text('heroSecondaryCtaText', 'Second button text', { hint: 'Opens the Books page.' })}
          </div>
        </div>

        <div className="card">
          <h2>“What you’ll gain” section</h2>
          <div className="row2">
            {text('benefitsEyebrow', 'Small heading')}
            {text('benefitsHeading', 'Heading')}
          </div>
          <p className="hint">The cards themselves are managed under Benefits.</p>
        </div>

        <div className="card">
          <h2>“Why read this book” section</h2>
          <div className="row2">
            {text('whyEyebrow', 'Small heading')}
            {text('whyHeading', 'Heading')}
          </div>
          {text('whyBody', 'Explanation', { long: true, rows: 4 })}
          {text('whyPoints', 'Key selling points', { long: true, rows: 4, optional: true, hint: 'One point per line (up to 8).' })}
          {text('whyCtaText', 'Button text')}
          <ImageField name="whyImage" label="Supporting image" current={s.whyImage} removeName="removeWhyImage" hint="Optional. Without one, the featured book’s cover is used." />
        </div>

        <div className="card">
          <h2>Other homepage sections</h2>
          <div className="row2">
            {text('featuredHeading', 'Featured books heading')}
            {text('testimonialsHeading', 'Testimonials heading')}
          </div>
          <div className="row2">
            {text('previewsHeading', 'Free previews heading')}
            {text('previewsIntro', 'Free previews intro')}
          </div>
          {text('ctaHeadline', 'Call-to-action headline')}
          {text('ctaDescription', 'Call-to-action text', { long: true, rows: 2 })}
          {text('ctaButtonText', 'Call-to-action button text')}
        </div>

        <div className="card">
          <h2>Newsletter</h2>
          {text('newsletterHeading', 'Heading')}
          {text('newsletterText', 'Text', { long: true, rows: 2 })}
        </div>

        <div className="card">
          <h2>Contact details</h2>
          {text('contactHeading', 'Heading')}
          {text('contactIntro', 'Intro', { long: true, rows: 2 })}
          <div className="row2">
            {text('contactEmail', 'Contact email', { type: 'email', optional: true })}
            {text('contactPhone', 'Phone number', { optional: true })}
          </div>
        </div>

        <div className="card">
          <h2>Social media</h2>
          <p className="hint" style={{ marginTop: 0 }}>Full https:// links. Leave blank to hide an icon.</p>
          <div className="row2">
            {text('instagramUrl', 'Instagram', { type: 'url', optional: true, max: 300 })}
            {text('facebookUrl', 'Facebook', { type: 'url', optional: true, max: 300 })}
          </div>
          <div className="row2">
            {text('twitterUrl', 'X (Twitter)', { type: 'url', optional: true, max: 300 })}
            {text('tiktokUrl', 'TikTok', { type: 'url', optional: true, max: 300 })}
          </div>
          {text('youtubeUrl', 'YouTube', { type: 'url', optional: true, max: 300 })}
        </div>

        <div className="card">
          <h2>Footer and SEO defaults</h2>
          {text('footerText', 'Footer text', { optional: true })}
          {text('seoTitle', 'Default SEO title', { max: 70 })}
          {text('seoDescription', 'Default SEO description', { long: true, rows: 2, max: 200 })}
        </div>

        <div className="form-actions">
          <button className="abtn abtn-primary" type="submit">
            Save settings
          </button>
        </div>
      </form>
    </>
  );
}
