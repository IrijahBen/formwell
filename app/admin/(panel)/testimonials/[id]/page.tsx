import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import TestimonialForm from '@/components/admin/TestimonialForm';
import { Flash, PageHeader, type AdminSearchParams } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit testimonial' };

export default async function EditTestimonial({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: AdminSearchParams }) {
  await requireAdmin();
  const { id } = await params;
  const { saved, error } = await searchParams;
  const [t, books] = await Promise.all([db.testimonial.findUnique({ where: { id } }), db.book.findMany({ orderBy: { title: 'asc' }, select: { id: true, title: true } })]);
  if (!t) notFound();
  return (
    <>
      <PageHeader title="Edit testimonial" />
      <Flash saved={saved} error={error} />
      <TestimonialForm testimonial={t} books={books} />
    </>
  );
}
