import { db } from '@/lib/db';
import { allow } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

/**
 * Records a click on a "Get Your Copy" button before the visitor leaves for Selar.
 * Only outbound clicks are tracked; completed purchases happen on Selar.
 */
export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || 'local';
  if (!allow(`track:${ip}`, 60, 60_000)) return new Response(null, { status: 429 });

  let body: { bookId?: unknown; page?: unknown; placement?: unknown };
  try {
    body = await req.json();
  } catch {
    return new Response(null, { status: 400 });
  }

  const bookId = typeof body.bookId === 'string' ? body.bookId.slice(0, 40) : '';
  if (!bookId) return new Response(null, { status: 400 });

  // The title always comes from the database, never from the browser.
  const book = await db.book.findUnique({ where: { id: bookId }, select: { id: true, title: true } });
  if (!book) return new Response(null, { status: 404 });

  const page = typeof body.page === 'string' && body.page.startsWith('/') ? body.page.slice(0, 200) : '/';
  const placement = typeof body.placement === 'string' ? body.placement.replace(/[^a-z0-9-]/gi, '').slice(0, 40) : '';

  await db.selarClick.create({ data: { bookId: book.id, bookTitle: book.title, sourcePage: page, placement } });
  return new Response(null, { status: 204 });
}
