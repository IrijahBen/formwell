'use client';

import { usePathname } from 'next/navigation';

type Props = {
  bookId: string;
  title: string;
  /** Selar (or other external) purchase URL for THIS book. */
  href: string;
  /** Which button this is, e.g. "hero" or "book-card"; stored with the click. */
  placement: string;
  children?: React.ReactNode;
  variant?: 'solid' | 'outline' | 'light';
  size?: 'md' | 'sm' | 'lg';
  className?: string;
};

/**
 * Opens the book's Selar page in a new tab and records the click (book, page,
 * placement, time). There is no internal checkout. Missing links render a
 * disabled "Coming soon" button instead of a dead link.
 */
export default function BuyButton({
  bookId,
  title,
  href,
  placement,
  children = 'Get Your Copy',
  variant = 'solid',
  size = 'md',
  className = '',
}: Props) {
  const pathname = usePathname();
  const cls = `btn btn-${variant}${size === 'md' ? '' : ` btn-${size}`}${className ? ` ${className}` : ''}`;

  if (!href) {
    return (
      <span className={`${cls} is-disabled`} aria-disabled="true">
        Coming soon
      </span>
    );
  }

  function track() {
    try {
      const payload = JSON.stringify({ bookId, page: pathname || '/', placement });
      if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
        navigator.sendBeacon('/api/track', new Blob([payload], { type: 'application/json' }));
      } else {
        void fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true });
      }
      // Lets Meta count outbound purchase intent (no-op when the pixel is not loaded).
      window.fbq?.('track', 'InitiateCheckout', { content_name: title, content_ids: [bookId], content_type: 'product' });
    } catch {
      /* tracking must never block the visitor */
    }
  }

  return (
    <a
      className={cls}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={track}
      onAuxClick={(e) => {
        if (e.button === 1) track();
      }}
    >
      {children}
      <span aria-hidden="true" className="btn-arrow">
        →
      </span>
    </a>
  );
}
