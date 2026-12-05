import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import BookForm from '@/components/admin/BookForm';
import { Flash, PageHeader, type AdminSearchParams } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Add book' };

export default async function NewBook({ searchParams }: { searchParams: AdminSearchParams }) {
  await requireAdmin();
  const { error } = await searchParams;
  const categories = await db.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], select: { id: true, name: true } });
  return (
    <>
      <PageHeader title="Add a book" intro="New books appear on the Books page, in their category, as soon as they are published." />
      <Flash error={error} />
      <BookForm categories={categories} />
    </>
  );
}
