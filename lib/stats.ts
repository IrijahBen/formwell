import { db } from './db';

const DAY = 86_400_000;

export async function getDashboardStats() {
  const now = Date.now();
  const since7 = new Date(now - 7 * DAY);
  const since30 = new Date(now - 30 * DAY);
  const since14 = new Date(now - 13 * DAY);
  since14.setUTCHours(0, 0, 0, 0);

  const [
    books,
    published,
    featured,
    categories,
    testimonials,
    publishedTestimonials,
    subscribers,
    unread,
    clicksTotal,
    clicks7,
    clicks30,
    topBooks,
    byPlacement,
    recent,
    dailyRows,
  ] = await Promise.all([
    db.book.count(),
    db.book.count({ where: { published: true } }),
    db.book.count({ where: { featured: true } }),
    db.category.count(),
    db.testimonial.count(),
    db.testimonial.count({ where: { published: true } }),
    db.newsletterSubscriber.count(),
    db.contactMessage.count({ where: { read: false } }),
    db.selarClick.count(),
    db.selarClick.count({ where: { createdAt: { gte: since7 } } }),
    db.selarClick.count({ where: { createdAt: { gte: since30 } } }),
    db.selarClick.groupBy({ by: ['bookTitle'], _count: { _all: true }, orderBy: { _count: { bookTitle: 'desc' } }, take: 5 }),
    db.selarClick.groupBy({ by: ['placement'], _count: { _all: true }, orderBy: { _count: { placement: 'desc' } }, take: 6 }),
    db.selarClick.findMany({ orderBy: { createdAt: 'desc' }, take: 8, select: { id: true, bookTitle: true, sourcePage: true, placement: true, createdAt: true } }),
    db.selarClick.findMany({ where: { createdAt: { gte: since14 } }, select: { createdAt: true }, take: 20000 }),
  ]);

  // Clicks per day for the last 14 days (UTC days).
  const buckets = new Map<string, number>();
  for (let i = 13; i >= 0; i--) buckets.set(new Date(now - i * DAY).toISOString().slice(0, 10), 0);
  for (const r of dailyRows) {
    const key = r.createdAt.toISOString().slice(0, 10);
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }
  const daily = Array.from(buckets, ([day, count]) => ({ day, count }));

  return {
    books,
    published,
    drafts: books - published,
    featured,
    categories,
    testimonials,
    publishedTestimonials,
    subscribers,
    unread,
    clicks: { total: clicksTotal, last7: clicks7, last30: clicks30 },
    topBooks: topBooks.map((t) => ({ title: t.bookTitle, count: t._count._all })),
    byPlacement: byPlacement.map((t) => ({ placement: t.placement || 'other', count: t._count._all })),
    recent,
    daily,
  };
}
