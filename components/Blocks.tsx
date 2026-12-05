import { iconSvg } from '@/lib/icons';
import type { PublicBenefit, PublicTestimonial } from '@/lib/books';
import SafeImage from './SafeImage';

export function SectionHead({ eyebrow, title, intro, id }: { eyebrow?: string; title: string; intro?: string; id?: string }) {
  return (
    <div className="sec-head">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 id={id}>{title}</h2>
      <span className="divider" aria-hidden="true" />
      {intro && <p className="sec-intro">{intro}</p>}
    </div>
  );
}

export function Stars({ value }: { value: number }) {
  const v = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <span className="stars" role="img" aria-label={`${v} out of 5 stars`}>
      {'★'.repeat(v)}
      <span className="dim">{'★'.repeat(5 - v)}</span>
    </span>
  );
}

export function BenefitIcon({ icon, iconImage }: { icon: string; iconImage: string | null }) {
  if (iconImage) {
    return (
      <span className="b-icon b-icon-img">
        <SafeImage src={`/uploads/${iconImage}`} alt="" width={24} height={24} fallback={<span />} />
      </span>
    );
  }
  return (
    <span className="b-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: iconSvg(icon) }} />
    </span>
  );
}

export function BenefitCards({ items, className = '' }: { items: PublicBenefit[]; className?: string }) {
  return (
    <ul className={`benefit-grid ${className}`}>
      {items.map((b) => (
        <li key={b.id} className="benefit-card">
          <BenefitIcon icon={b.icon} iconImage={b.iconImage} />
          <h3>{b.title}</h3>
          <p>{b.description}</p>
        </li>
      ))}
    </ul>
  );
}

export function TestimonialGrid({ items }: { items: PublicTestimonial[] }) {
  return (
    <ul className="t-grid">
      {items.map((t) => (
        <li key={t.id}>
          <figure className={`t-card${t.image ? '' : ' no-photo'}`}>
            {t.image && (
              <div className="t-photo">
                <SafeImage src={`/uploads/${t.image}`} alt={`Photo from ${t.name}`} className="t-img" />
              </div>
            )}
            <figcaption>
              {t.rating ? <Stars value={t.rating} /> : null}
              <blockquote>
                <p>{t.description}</p>
              </blockquote>
              <span className="t-meta">
                <b>{t.name}</b>
                {t.bookTitle && <em>on {t.bookTitle}</em>}
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
