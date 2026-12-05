import Link from 'next/link';
import { bookHref, type PublicBook } from '@/lib/books';
import BuyButton from './BuyButton';
import SafeImage from './SafeImage';

export default function BookCard({ book, placement = 'book-card' }: { book: PublicBook; placement?: string }) {
  const href = bookHref(book);
  return (
    <article className="book-card">
      <Link href={href} className="bc-cover" tabIndex={-1} aria-hidden="true">
        <SafeImage
          src={book.cover ? `/uploads/${book.cover}` : null}
          alt={`${book.title} cover`}
          className="bc-img"
          width={300}
          height={400}
          fallback={<span className="bc-initials">{book.title.slice(0, 2).toUpperCase()}</span>}
        />
      </Link>
      <div className="bc-body">
        {book.category && <span className="chip">{book.category.name}</span>}
        <h3>
          <Link href={href}>{book.title}</Link>
        </h3>
        <p className="bc-blurb">{book.blurb}</p>
        {book.price && <p className="bc-price">{book.price}</p>}
        <div className="bc-actions">
          <Link href={href} className="btn btn-outline btn-sm">
            View Details
          </Link>
          <BuyButton bookId={book.id} title={book.title} href={book.selarUrl || book.externalUrl || ''} placement={placement} size="sm">
            Get Your Copy
          </BuyButton>
        </div>
      </div>
    </article>
  );
}
