'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Benefits', href: '/#benefits' },
  { label: 'Testimonials', href: '/#testimonials' },
  { label: 'Free Previews', href: '/#previews' },
  { label: 'Books', href: '/books' },
  { label: 'Contact', href: '/#contact' },
];

function isActive(href: string, pathname: string) {
  if (href === '/') return pathname === '/';
  if (href === '/books') return pathname.startsWith('/books');
  return false;
}

/** Text-only brand + responsive navigation. */
export default function SiteHeader({ siteName }: { siteName: string }) {
  const pathname = usePathname() || '/';
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="shell">
        <div className="nav-bar">
          <Link href="/" className="brand" onClick={() => setOpen(false)}>
            {siteName}
          </Link>

          <nav className="nav-links" aria-label="Main">
            {LINKS.map((l) => (
              <Link key={l.label} href={l.href} aria-current={isActive(l.href, pathname) ? 'page' : undefined}>
                {l.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className={open ? 'bars is-open' : 'bars'}>
              <i />
              <i />
              <i />
            </span>
          </button>
        </div>

        <nav id="mobile-menu" className="mobile-menu" aria-label="Mobile" hidden={!open}>
          {LINKS.map((l) => (
            <Link key={l.label} href={l.href} aria-current={isActive(l.href, pathname) ? 'page' : undefined} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
