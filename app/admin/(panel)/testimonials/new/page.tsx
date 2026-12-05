import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import TestimonialForm from '@/components/admin/TestimonialForm';
import { Flash, PageHeader } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Add testimonial' };

export default async function NewTestimonial({ searchParams }: { searchParams: Promise<{ error?: string; book?: string }> }) {
  await requireAdmin();
  const { error, book } = await searchParams;
  const books = await db.book.findMany({ orderBy: { title: 'asc' }, select: { id: true, title: true } });
  return (
    <>
      <PageHeader title="Add a testimonial" />
      <Flash error={error} />
      <TestimonialForm books={books} defaultBookId={book} />
    </>
  );
}
