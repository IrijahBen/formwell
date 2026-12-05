import Link from 'next/link';
import type { Settings } from '@/lib/settings';

const SOCIALS: { key: 'instagramUrl' | 'facebookUrl' | 'twitterUrl' | 'tiktokUrl' | 'youtubeUrl'; label: string; svg: string }[] = [
  { key: 'instagramUrl', label: 'Instagram', svg: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8" fill="currentColor"/>' },
  { key: 'facebookUrl', label: 'Facebook', svg: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>' },
  { key: 'twitterUrl', label: 'X (Twitter)', svg: '<path d="M4 4l16 16M20 4 4 20"/>' },
  { key: 'tiktokUrl', label: 'TikTok', svg: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.3 2.5 2 4.3 5 4.5"/>' },
  { key: 'youtubeUrl', label: 'YouTube', svg: '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="m10.5 9.5 4 2.5-4 2.5v-5z" fill="currentColor"/>' },
];

export function SocialLinks({ settings, className = '' }: { settings: Settings; className?: string }) {
  const items = SOCIALS.filter((s) => settings[s.key]);
  if (items.length === 0) return null;
  return (
    <ul className={`socials ${className}`} aria-label="Social media">
      {items.map((s) => (
        <li key={s.key}>
          <a href={settings[s.key]} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: s.svg }} />
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function SiteFooter({ settings }: { settings: Settings }) {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <Link href="/" className="brand">
            {settings.siteName}
          </Link>
          {settings.footerText && <p>{settings.footerText}</p>}
          <SocialLinks settings={settings} />
        </div>
        <nav className="footer-nav" aria-label="Footer">
          <Link href="/">Home</Link>
          <Link href="/books">Books</Link>
          <Link href="/#benefits">Benefits</Link>
          <Link href="/#testimonials">Testimonials</Link>
          <Link href="/#contact">Contact</Link>
        </nav>
      </div>
      <div className="shell footer-bottom">
        <span>
          © {new Date().getFullYear()} {settings.siteName}. All rights reserved.
        </span>
      </div>
    </footer>
  );
}
