import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import BenefitForm from '@/components/admin/BenefitForm';
import { Flash, PageHeader, type AdminSearchParams } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edit benefit' };

export default async function EditBenefit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: AdminSearchParams }) {
  await requireAdmin();
  const { id } = await params;
  const { saved, error } = await searchParams;
  const [benefit, books] = await Promise.all([
    db.benefit.findUnique({ where: { id } }),
    db.book.findMany({ orderBy: { title: 'asc' }, select: { id: true, title: true } }),
  ]);
  if (!benefit) notFound();
  return (
    <>
      <PageHeader title="Edit benefit" />
      <Flash saved={saved} error={error} />
      <BenefitForm benefit={benefit} books={books} />
    </>
  );
}
