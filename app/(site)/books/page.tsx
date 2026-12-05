import type { Metadata } from 'next';
import Link from 'next/link';
import BookCard from '@/components/BookCard';
import { getBooksPageData } from '@/lib/books';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Explore Our Books',
  description: 'Browse every book in the library, read free previews and get your copy through Selar.',
};

type SP = Promise<{ q?: string | string[]; category?: string | string[] }>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';

function filterHref(category: string, q: string) {
  const p = new URLSearchParams();
  if (q) p.set('q', q);
  if (category) p.set('category', category);
  const qs = p.toString();
  return qs ? `/books?${qs}` : '/books';
}

export default async function BooksPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 80);
  const category = one(sp.category).trim().slice(0, 80);
  const data = await getBooksPageData(q, category);
  const activeCategory = data.categories.find((c) => c.slug === category);

  return (
    <main>
      <section className="page-hero">
        <div className="shell narrow center">
          <span className="eyebrow">The library</span>
          <h1>Explore Our Books</h1>
          <span className="divider" aria-hidden="true" />
          <p className="sec-intro">Find a book that fits where you want to go. Read the details, see what readers say, then get your copy through Selar.</p>

          <form className="search-bar" action="/books" role="search">
            {category && <input type="hidden" name="category" value={category} />}
            <label className="sr-only" htmlFor="book-search">
              Search books
            </label>
            <input id="book-search" type="search" name="q" defaultValue={q} placeholder="Search by title or keyword" maxLength={80} />
            <button type="submit" className="btn btn-solid">
              Search
            </button>
          </form>

          {data.categories.length > 0 && (
            <nav className="filters" aria-label="Filter by category">
              <Link href={filterHref('', q)} className={`filter${category ? '' : ' is-active'}`} aria-current={category ? undefined : 'true'}>
                All
              </Link>
              {data.categories.map((c) => (
                <Link key={c.slug} href={filterHref(c.slug, q)} className={`filter${category === c.slug ? ' is-active' : ''}`} aria-current={category === c.slug ? 'true' : undefined}>
                  {c.name} <span>{c.count}</span>
                </Link>
              ))}
            </nav>
          )}
        </div>
      </section>

      <section className="section section-white books-body">
        <div className="shell">
          {data.total === 0 ? (
            <div className="empty-card">
              <h2>No books yet</h2>
              <p>New books are on the way. Check back soon.</p>
            </div>
          ) : data.filtered ? (
            <>
              <p className="result-line" role="status">
                {data.results.length} {data.results.length === 1 ? 'book' : 'books'}
                {q ? <> matching “{q}”</> : null}
                {activeCategory ? <> in {activeCategory.name}</> : null}
                {' · '}
                <Link href="/books">Clear filters</Link>
              </p>
              {data.results.length === 0 ? (
                <div className="empty-card">
                  <h2>No books found</h2>
                  <p>Try a different word, or browse everything.</p>
                  <Link href="/books" className="btn btn-outline">
                    Show all books
                  </Link>
                </div>
              ) : (
                <div className="book-grid">
                  {data.results.map((b) => (
                    <BookCard key={b.id} book={b} />
                  ))}
                </div>
              )}
            </>
          ) : (
            data.groups.map((g) => (
              <div className="cat-section" key={g.key} id={`cat-${g.key}`}>
                {g.name && <h2 className="cat-title">{g.name}</h2>}
                <div className="book-grid">
                  {g.books.map((b) => (
                    <BookCard key={b.id} book={b} />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
