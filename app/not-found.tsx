import Link from 'next/link';
import { connection } from 'next/server';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { getSettings } from '@/lib/settings';

export default async function NotFound() {
  await connection(); // render per request so the latest site name is used
  const settings = await getSettings();
  return (
    <>
      <SiteHeader siteName={settings.siteName} />
      <main className="section section-blush not-found">
        <div className="shell narrow center">
          <span className="eyebrow">Error 404</span>
          <h1>Page not found</h1>
          <p className="sec-intro">The page you are looking for doesn&rsquo;t exist or has moved.</p>
          <div className="hero-actions center-actions">
            <Link href="/" className="btn btn-solid">
              Back to Home
            </Link>
            <Link href="/books" className="btn btn-outline">
              Explore Books
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
