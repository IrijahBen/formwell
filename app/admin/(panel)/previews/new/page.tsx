import Link from 'next/link';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import PreviewForm from '@/components/admin/PreviewForm';
import { Empty, Flash, PageHeader } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Add previews' };

export default async function NewPreview({ searchParams }: { searchParams: Promise<{ error?: string; book?: string }> }) {
  await requireAdmin();
  const { error, book } = await searchParams;
  const books = await db.book.findMany({ orderBy: { title: 'asc' }, select: { id: true, title: true } });
  return (
    <>
      <PageHeader title="Add free previews" />
      <Flash error={error} />
      {books.length === 0 ? (
        <Empty title="Add a book first" text="Previews belong to a book." action={{ href: '/admin/books/new', label: 'Add book' }} />
      ) : (
        <PreviewForm books={books} defaultBookId={book} />
      )}
      <p className="hint">
        <Link href="/admin/previews">← Back to previews</Link>
      </p>
    </>
  );
}
