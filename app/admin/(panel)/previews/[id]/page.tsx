import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import PreviewForm from '@/components/admin/PreviewForm';
import { Flash, PageHeader, type AdminSearchParams } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit preview' };

export default async function EditPreview({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: AdminSearchParams }) {
  await requireAdmin();
  const { id } = await params;
  const { saved, error } = await searchParams;
  const [preview, books] = await Promise.all([db.bookPreview.findUnique({ where: { id } }), db.book.findMany({ orderBy: { title: 'asc' }, select: { id: true, title: true } })]);
  if (!preview) notFound();
  return (
    <>
      <PageHeader title="Edit preview" />
      <Flash saved={saved} error={error} />
      <PreviewForm preview={preview} books={books} />
    </>
  );
}
