import { db } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const cell = (v: string) => `"${v.replace(/"/g, '""')}"`;

export async function GET() {
  if (!(await isAdmin())) return new Response('Unauthorized', { status: 401 });
  const rows = await db.newsletterSubscriber.findMany({ orderBy: { createdAt: 'desc' }, select: { email: true, source: true, createdAt: true } });
  // Guard against spreadsheet formula injection in values that start with = + - @
  const safe = (v: string) => (/^[=+\-@]/.test(v) ? `'${v}` : v);
  const csv = ['email,form,subscribed_at', ...rows.map((r) => [cell(safe(r.email)), cell(r.source ?? ''), cell(r.createdAt.toISOString())].join(','))].join('\r\n');
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="subscribers.csv"',
      'Cache-Control': 'no-store',
    },
  });
}
