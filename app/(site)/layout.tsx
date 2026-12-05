import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { getSettings } from '@/lib/settings';

export const dynamic = 'force-dynamic';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <SiteHeader siteName={settings.siteName} />
      {children}
      <SiteFooter settings={settings} />
    </>
  );
}
