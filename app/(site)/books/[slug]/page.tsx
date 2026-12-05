import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BookCard from '@/components/BookCard';
import { BenefitCards, SectionHead, TestimonialGrid } from '@/components/Blocks';
import BuyButton from '@/components/BuyButton';
import PreviewGallery from '@/components/PreviewGallery';
import SafeImage from '@/components/SafeImage';
import { getBookDetail } from '@/lib/books';
import { truncate } from '@/lib/format';

export const dynamic = 'force-dynamic';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const data = await getBookDetail(slug);
  if (!data) return { title: 'Book not found' };
  const { book } = data;
  const title = book.seoTitle?.trim() || book.title;
  const description = book.seoDescription?.trim() || book.shortDescription.trim() || truncate(book.description, 155);
  const images = book.cover ? [{ url: `/uploads/${book.cover}`, alt: book.title }] : undefined;
  return { title, description, openGraph: { title, description, type: 'website', images } };
}

export default async function BookPage({ params }: { params: Params }) {
  const { slug } = await params;
  const data = await getBookDetail(slug);
  if (!data) notFound();
  const { book, benefits, previews, testimonials, related } = data;
  const buy = book.selarUrl || book.externalUrl || '';
  const coverSrc = book.cover ? `/uploads/${book.cover}` : null;

  return (
    <main>
      <section className="detail-hero">
        <div className="shell">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/books">Books</Link>
            {book.category && (
              <>
                <span aria-hidden="true">/</span>
                <Link href={`/books?category=${book.category.slug}`}>{book.category.name}</Link>
              </>
            )}
          </nav>

          <div className="detail-grid">
            <div className="detail-art">
              <div className="hero-circle small" aria-hidden="true" />
              <SafeImage src={coverSrc} alt={`${book.title} cover`} className="detail-cover" width={420} height={560} priority fallback={<span className="bc-initials">{book.title.slice(0, 2).toUpperCase()}</span>} />
            </div>

            <div className="detail-copy">
              {book.category && <span className="chip">{book.category.name}</span>}
              <h1>{book.title}</h1>
              {book.shortDescription && <p className="lead">{book.shortDescription}</p>}
              {book.price && <p className="detail-price">{book.price}</p>}
              <div className="hero-actions">
                <BuyButton bookId={book.id} title={book.title} href={buy} placement="detail-hero" size="lg">
                  Get Your Copy
                </BuyButton>
                {previews.length > 0 && (
                  <a href="#book-previews" className="btn btn-outline btn-lg">
                    Read a Free Preview
                  </a>
                )}
              </div>
              <p className="fine">Secure checkout on Selar · Instant digital delivery</p>
              {book.externalUrl && book.selarUrl && (
                <p className="fine">
                  Prefer another store?{' '}
                  <BuyButton bookId={book.id} title={book.title} href={book.externalUrl} placement="detail-external" variant="outline" size="sm" className="inline-btn">
                    Buy here instead
                  </BuyButton>
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white" aria-labelledby="about-title">
        <div className="shell narrow">
          <SectionHead eyebrow="About this book" title="What it’s about" id="about-title" />
          <div className="prose">
            {book.description.split(/\n{2,}/).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      {benefits.length > 0 && (
        <section className="section section-blush" aria-labelledby="gain-title">
          <div className="shell">
            <SectionHead eyebrow="Benefits" title="What You’ll Gain From This Book" id="gain-title" />
            <BenefitCards items={benefits} className="three" />
          </div>
        </section>
      )}

      {previews.length > 0 && (
        <section className="section section-white" id="book-previews" aria-labelledby="pv-title">
          <div className="shell">
            <SectionHead eyebrow="Free preview" title="Take a Look Inside" id="pv-title" />
            <PreviewGallery items={previews} />
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="section section-blush" aria-labelledby="tt-title">
          <div className="shell">
            <SectionHead eyebrow="Reader stories" title="What Readers Are Saying" id="tt-title" />
            <TestimonialGrid items={testimonials} />
          </div>
        </section>
      )}

      <section className="section cta" aria-labelledby="buy-title">
        <div className="shell narrow center">
          <span className="eyebrow">{book.title}</span>
          <h2 id="buy-title">Ready to read it?</h2>
          <p className="sec-intro">Get your copy now. Checkout is handled securely on Selar and your book is delivered right after payment.</p>
          <BuyButton bookId={book.id} title={book.title} href={buy} placement="detail-footer" size="lg">
            Get Your Copy{book.price ? ` · ${book.price}` : ''}
          </BuyButton>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section-white" aria-labelledby="related-title">
          <div className="shell">
            <SectionHead eyebrow="Keep reading" title="Related Books" id="related-title" />
            <div className="book-grid">
              {related.map((b) => (
                <BookCard key={b.id} book={b} placement="related" />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
