<<<<<<< HEAD
import { db } from '@/lib/db';
import { FILE_RE } from '@/lib/uploads';

export const dynamic = 'force-dynamic';

// Serves images stored in the database (StoredImage table).
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!FILE_RE.test(file)) return new Response('Not found', { status: 404 });

  const row = await db.storedImage.findUnique({ where: { id: file } });
  if (!row) return new Response('Not found', { status: 404 });

  return new Response(new Uint8Array(row.data), {
    headers: {
      'Content-Type': row.mime,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
=======
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return new NextResponse('Not found', { status: 404 });
>>>>>>> 24de05156a0b32c53d62c0cf60f523e73edbe2ad
}
