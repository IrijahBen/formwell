import Link from 'next/link';
import type { HomeData, PublicBook } from '@/lib/books';
import { splitPoints } from '@/lib/settings';
import BookCard from './BookCard';
import { BenefitCards, SectionHead, TestimonialGrid } from './Blocks';
import BuyButton from './BuyButton';
import ContactForm from './ContactForm';
import NewsletterForm from './NewsletterForm';
import PreviewGallery from './PreviewGallery';
import SafeImage from './SafeImage';
import { SocialLinks } from './SiteFooter';

const cover = (b: PublicBook | null) => (b?.cover ? `/uploads/${b.cover}` : null);
const buyUrl = (b: PublicBook | null) => (b ? b.selarUrl || b.externalUrl || '' : '');

export default function Home({ data }: { data: HomeData }) {
  const { settings: s, hero, featured, benefits, testimonials, previews } = data;
  const points = splitPoints(s.whyPoints);
  const whyImage = s.whyImage ? `/uploads/${s.whyImage}` : cover(hero);
  const heroText = s.heroDescription.trim() || hero?.blurb || 'Books worth reading, with free previews and instant delivery through Selar.';

  return (
    <main>
      {/* HERO */}
      <section className="hero" id="top">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">{s.heroEyebrow}</span>
            <h1>{s.heroHeadline}</h1>
            <p className="lead">{heroText}</p>
            {hero && (
              <p className="hero-meta">
                Featured book: <strong>{hero.title}</strong>
                {hero.price ? <> · {hero.price}</> : null}
              </p>
            )}
            <NewsletterForm source="hero" />
            <div className="hero-actions">
              {hero ? (
                <BuyButton bookId={hero.id} title={hero.title} href={buyUrl(hero)} placement="hero" size="lg">
                  {s.heroCtaText}
                </BuyButton>
              ) : null}
              <Link href="/books" className="btn btn-outline btn-lg">
                {s.heroSecondaryCtaText}
              </Link>
            </div>
          </div>

          <div className="hero-art" aria-hidden={hero ? undefined : true}>
            <span className="orb orb-a" aria-hidden="true" />
            <span className="orb orb-b" aria-hidden="true" />
            <div className="hero-circle" aria-hidden="true" />
            {hero && (
              <div className="hero-book">
                <SafeImage src={cover(hero)} alt={`${hero.title} cover`} className="hero-cover" width={360} height={480} priority fallback={<span className="bc-initials">{hero.title.slice(0, 2).toUpperCase()}</span>} />
                {hero.price && (
                  <span className="hero-badge">
                    <small>Only</small>
                    <b>{hero.price}</b>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="section section-white" id="benefits" aria-labelledby="benefits-title">
        <div className="shell">
          <SectionHead eyebrow={s.benefitsEyebrow} title={s.benefitsHeading} id="benefits-title" />
          {benefits.length === 0 ? (
            <p className="empty">Benefits will appear here once they are added in the admin panel.</p>
          ) : (
            <div className={`benefits-layout${hero ? '' : ' no-art'}`}>
              {hero && (
                <div className="framed">
                  <SafeImage src={cover(hero)} alt={`${hero.title} cover`} className="framed-img" width={360} height={480} fallback={<span className="bc-initials">{hero.title.slice(0, 2).toUpperCase()}</span>} />
                </div>
              )}
              <BenefitCards items={benefits} />
            </div>
          )}
        </div>
      </section>

      {/* WHY READ THIS BOOK */}
      <section className="section section-blush" id="why" aria-labelledby="why-title">
        <div className={`shell why-layout${whyImage ? '' : ' no-art'}`}>
          {whyImage && (
            <div className="why-art">
              <SafeImage src={whyImage} alt={hero ? `${hero.title}` : 'Featured book'} className="why-img" width={520} height={560} />
            </div>
          )}
          <div className="why-copy">
            <span className="eyebrow">{s.whyEyebrow}</span>
            <h2 id="why-title">{s.whyHeading}</h2>
            <span className="divider left" aria-hidden="true" />
            <p>{s.whyBody}</p>
            {points.length > 0 && (
              <ul className="ticks">
                {points.map((p) => (
                  <li key={p}>
                    <i aria-hidden="true">✓</i>
                    {p}
                  </li>
                ))}
              </ul>
            )}
            {hero && (
              <BuyButton bookId={hero.id} title={hero.title} href={buyUrl(hero)} placement="why-read" size="lg">
                {s.whyCtaText}
              </BuyButton>
            )}
          </div>
        </div>
      </section>

      {/* FEATURED BOOKS */}
      <section className="section section-white" id="featured" aria-labelledby="featured-title">
        <div className="shell">
          <SectionHead eyebrow="Our library" title={s.featuredHeading} id="featured-title" />
          {featured.length === 0 ? (
            <p className="empty">New books are coming soon.</p>
          ) : (
            <div className="book-grid">
              {featured.map((b) => (
                <BookCard key={b.id} book={b} placement="featured" />
              ))}
            </div>
          )}
          <div className="center-action">
            <Link href="/books" className="btn btn-outline">
              View All Books
            </Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section section-blush" id="testimonials" aria-labelledby="testimonials-title">
        <div className="shell">
          <SectionHead eyebrow="Reader stories" title={s.testimonialsHeading} id="testimonials-title" />
          {testimonials.length === 0 ? <p className="empty">Reader testimonials will appear here soon.</p> : <TestimonialGrid items={testimonials} />}
        </div>
      </section>

      {/* FREE PREVIEWS */}
      <section className="section section-white" id="previews" aria-labelledby="previews-title">
        <div className="shell">
          <SectionHead eyebrow="Free previews" title={s.previewsHeading} intro={s.previewsIntro} id="previews-title" />
          {previews.length === 0 ? <p className="empty">Free page previews will appear here soon.</p> : <PreviewGallery items={previews} />}
        </div>
      </section>

      {/* CALL TO ACTION */}
      {hero && (
        <section className="section cta" aria-labelledby="cta-title">
          <div className="shell cta-grid">
            <div className="cta-copy">
              <span className="eyebrow">{hero.title}</span>
              <h2 id="cta-title">{s.ctaHeadline}</h2>
              <p>{s.ctaDescription}</p>
              <BuyButton bookId={hero.id} title={hero.title} href={buyUrl(hero)} placement="cta" size="lg">
                {s.ctaButtonText}
              </BuyButton>
            </div>
            <div className="cta-art">
              <div className="cta-circle" aria-hidden="true" />
              <SafeImage src={cover(hero)} alt={`${hero.title} cover`} className="cta-cover" width={300} height={400} fallback={<span className="bc-initials">{hero.title.slice(0, 2).toUpperCase()}</span>} />
            </div>
          </div>
        </section>
      )}

      {/* NEWSLETTER */}
      <section className="section section-white newsletter" id="newsletter" aria-labelledby="newsletter-title">
        <div className="shell narrow center">
          <span className="eyebrow">Newsletter</span>
          <h2 id="newsletter-title">{s.newsletterHeading}</h2>
          <span className="divider" aria-hidden="true" />
          <p className="sec-intro">{s.newsletterText}</p>
          <NewsletterForm source="newsletter" className="stack" />
        </div>
      </section>

      {/* CONTACT */}
      <section className="section section-blush" id="contact" aria-labelledby="contact-title">
        <div className="shell contact-layout">
          <div className="contact-info">
            <span className="eyebrow">Contact</span>
            <h2 id="contact-title">{s.contactHeading}</h2>
            <span className="divider left" aria-hidden="true" />
            <p>{s.contactIntro}</p>
            <ul className="contact-list">
              {s.contactEmail && (
                <li>
                  <span>Email</span>
                  <a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a>
                </li>
              )}
              {s.contactPhone && (
                <li>
                  <span>Phone</span>
                  <a href={`tel:${s.contactPhone.replace(/[^\d+]/g, '')}`}>{s.contactPhone}</a>
                </li>
              )}
            </ul>
            <SocialLinks settings={s} />
          </div>
          <div className="contact-card">
            <ContactForm />
          </div>
        </div>
      </section>
    </main>
  );
}
