import type { Metadata } from 'next';
import Home from '@/components/Home';
import { getHomeData } from '@/lib/books';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { settings, hero } = await getHomeData();
  const image = hero?.cover ? [{ url: `/uploads/${hero.cover}`, alt: hero.title }] : undefined;
  return {
    title: { absolute: settings.seoTitle },
    description: settings.seoDescription,
    openGraph: { title: settings.seoTitle, description: settings.seoDescription, type: 'website', images: image },
  };
}

export default async function HomePage() {
  const data = await getHomeData();
  return <Home data={data} />;
}
