'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const ITEMS: { href: string; label: string; icon: string; badge?: 'unread' }[] = [
  { href: '/admin', label: 'Dashboard', icon: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>' },
  { href: '/admin/books', label: 'Books', icon: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>' },
  { href: '/admin/categories', label: 'Categories', icon: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>' },
  { href: '/admin/benefits', label: 'Benefits', icon: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3z"/>' },
  { href: '/admin/testimonials', label: 'Testimonials', icon: '<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12z"/>' },
  { href: '/admin/previews', label: 'Book Previews', icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/>' },
  { href: '/admin/subscribers', label: 'Newsletter Subscribers', icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>' },
  { href: '/admin/messages', label: 'Contact Messages', icon: '<path d="M4 4h16v12H8l-4 4V4z"/>', badge: 'unread' },
  { href: '/admin/settings', label: 'Website Settings', icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>' },
];

function Icon({ d }: { d: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />;
}

export default function AdminNav({ unread, logout }: { unread: number; logout: React.ReactNode }) {
  const pathname = usePathname() || '/admin';
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <aside className="side">
      <div className="side-top">
        <Link href="/admin" className="side-brand" onClick={() => setOpen(false)}>
          Fromwell <span>Admin</span>
        </Link>
        <button type="button" className="side-toggle" aria-expanded={open} aria-controls="side-menu" onClick={() => setOpen((v) => !v)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      <nav id="side-menu" className={`side-menu${open ? ' is-open' : ''}`} aria-label="Admin">
        {ITEMS.map((it) => (
          <Link key={it.href} href={it.href} className={active(it.href) ? 'is-active' : ''} aria-current={active(it.href) ? 'page' : undefined} onClick={() => setOpen(false)}>
            <Icon d={it.icon} />
            <span>{it.label}</span>
            {it.badge === 'unread' && unread > 0 && <b className="count">{unread}</b>}
          </Link>
        ))}
        <div className="side-sep" />
        <a href="/" target="_blank" rel="noopener noreferrer">
          <Icon d='<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>' />
          <span>View Website</span>
        </a>
        {logout}
      </nav>
    </aside>
  );
}
