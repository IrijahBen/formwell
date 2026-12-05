'use server';

import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { bail, backTo, done, errMessage, flag, refreshSite, str } from '@/lib/admin';
import { formatPrice, isHttpsUrl } from '@/lib/format';
import { moveItem, nextOrder, type Direction } from '@/lib/reorder';
import { slugify, uniqueSlug } from '@/lib/slug';
import { deleteImage, deleteImages, hasFile, saveImage } from '@/lib/uploads';

export async function saveBook(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const back = id ? `/admin/books/${id}` : '/admin/books/new';

  const title = str(formData, 'title', 150);
  const shortDescription = str(formData, 'shortDescription', 300);
  const description = str(formData, 'description', 10000);
  const price = formatPrice(str(formData, 'price', 40));
  const selarUrl = str(formData, 'selarUrl', 500);
  const externalUrl = str(formData, 'externalUrl', 500);
  const seoTitle = str(formData, 'seoTitle', 70);
  const seoDescription = str(formData, 'seoDescription', 200);
  const categoryInput = str(formData, 'categoryId', 40);
  const slugInput = slugify(str(formData, 'slug', 100));
  const published = flag(formData, 'published');
  const featured = flag(formData, 'featured');

  if (!title) bail(back, 'Title is required.');
  if (!description) bail(back, 'The full description is required.');
  if (!price) bail(back, 'Price is required.');
  if (selarUrl && !isHttpsUrl(selarUrl)) bail(back, 'The Selar link must be a full https:// URL.');
  if (externalUrl && !isHttpsUrl(externalUrl)) bail(back, 'The external purchase link must be a full https:// URL.');

  const existing = id ? await db.book.findUnique({ where: { id } }) : null;
  if (id && !existing) bail('/admin/books', 'That book no longer exists.');

  const categoryId = categoryInput && (await db.category.findUnique({ where: { id: categoryInput }, select: { id: true } })) ? categoryInput : null;

  const others = id ? { id: { not: id } } : {};
  let slug: string;
  if (slugInput) {
    const clash = await db.book.findFirst({ where: { slug: slugInput, ...others }, select: { id: true } });
    if (clash) bail(back, 'That URL slug is already used by another book.');
    slug = slugInput;
  } else if (existing?.slug) {
    slug = existing.slug;
  } else {
    slug = await uniqueSlug(title, async (s) => !!(await db.book.findFirst({ where: { slug: s, ...others }, select: { id: true } })), 'book');
  }

  const file = formData.get('cover');
  let newCover: string | null = null;
  let uploadError = '';
  if (hasFile(file)) {
    try {
      newCover = await saveImage(file);
    } catch (e) {
      uploadError = errMessage(e);
    }
  }
  if (uploadError) bail(back, uploadError);

  const data = {
    title,
    slug,
    shortDescription,
    description,
    price,
    selarUrl,
    externalUrl: externalUrl || null,
    categoryId,
    seoTitle: seoTitle || null,
    seoDescription: seoDescription || null,
    published,
    featured,
  };

  let savedId = id;
  try {
    if (existing) {
      await db.book.update({ where: { id }, data: { ...data, ...(newCover ? { cover: newCover } : {}) } });
      if (newCover) await deleteImage(existing.cover);
    } else {
      const created = await db.book.create({ data: { ...data, cover: newCover, sortOrder: await nextOrder('book') } });
      savedId = created.id;
    }
  } catch (e) {
    await deleteImage(newCover);
    console.error('[saveBook]', e);
    bail(back, 'Could not save the book. Please try again.');
  }
  refreshSite();
  done(`/admin/books/${savedId}`);
}

export async function toggleBook(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const book = await db.book.findUnique({ where: { id }, select: { published: true } });
  if (book) await db.book.update({ where: { id }, data: { published: !book.published } });
  refreshSite();
  done(backTo(formData, '/admin/books'));
}

export async function toggleFeatured(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const book = await db.book.findUnique({ where: { id }, select: { featured: true } });
  if (book) await db.book.update({ where: { id }, data: { featured: !book.featured } });
  refreshSite();
  done(backTo(formData, '/admin/books'));
}

export async function moveBook(formData: FormData) {
  await requireAdmin();
  await moveItem('book', str(formData, 'id', 40), formData.get('dir') === 'up' ? 'up' : ('down' as Direction));
  refreshSite();
  done(backTo(formData, '/admin/books'), 'moved');
}

export async function deleteBook(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const book = await db.book.findUnique({
    where: { id },
    select: { cover: true, previews: { select: { image: true } }, benefits: { select: { iconImage: true } } },
  });
  if (book) {
    await db.book.delete({ where: { id } }); // previews and benefits cascade; testimonials and click history are kept
    await deleteImages([book.cover, ...book.previews.map((p) => p.image), ...book.benefits.map((b) => b.iconImage)]);
  }
  refreshSite();
  done('/admin/books', 'deleted');
}
