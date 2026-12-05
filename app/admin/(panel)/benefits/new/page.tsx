import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import BenefitForm from '@/components/admin/BenefitForm';
import { Flash, PageHeader } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Add benefit' };

export default async function NewBenefit({ searchParams }: { searchParams: Promise<{ error?: string; book?: string }> }) {
  await requireAdmin();
  const { error, book } = await searchParams;
  const books = await db.book.findMany({ orderBy: { title: 'asc' }, select: { id: true, title: true } });
  return (
    <>
      <PageHeader title="Add a benefit" />
      <Flash error={error} />
      <BenefitForm books={books} defaultBookId={book} />
    </>
  );
}
