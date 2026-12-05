'use server';

import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { bail, backTo, done, errMessage, flag, refreshSite, str } from '@/lib/admin';
import { ICON_KEYS } from '@/lib/icons';
import { moveItem, nextOrder } from '@/lib/reorder';
import { uniqueSlug } from '@/lib/slug';
import { deleteImage, hasFile, saveImage } from '@/lib/uploads';

// ---------------------------------------------------------------- categories

export async function saveCategory(formData: FormData) {
  await requireAdmin();
  const back = '/admin/categories';
  const id = str(formData, 'id', 40);
  const name = str(formData, 'name', 60);
  if (!name) bail(back, 'Category name is required.');

  const others = id ? { id: { not: id } } : {};
  const dupe = await db.category.findFirst({ where: { name: { equals: name, mode: 'insensitive' }, ...others }, select: { id: true } });
  if (dupe) bail(back, 'A category with that name already exists.');

  const taken = async (s: string) => !!(await db.category.findFirst({ where: { slug: s, ...others }, select: { id: true } }));
  if (id) {
    const existing = await db.category.findUnique({ where: { id } });
    if (!existing) bail(back, 'That category no longer exists.');
    const slug = existing.name === name ? existing.slug : await uniqueSlug(name, taken, 'category');
    await db.category.update({ where: { id }, data: { name, slug, published: flag(formData, 'published') } });
  } else {
    await db.category.create({
      data: { name, slug: await uniqueSlug(name, taken, 'category'), published: true, sortOrder: await nextOrder('category') },
    });
  }
  refreshSite();
  done(back);
}

export async function toggleCategory(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const c = await db.category.findUnique({ where: { id }, select: { published: true } });
  if (c) await db.category.update({ where: { id }, data: { published: !c.published } });
  refreshSite();
  done('/admin/categories');
}

export async function moveCategory(formData: FormData) {
  await requireAdmin();
  await moveItem('category', str(formData, 'id', 40), formData.get('dir') === 'up' ? 'up' : 'down');
  refreshSite();
  done('/admin/categories', 'moved');
}

/** Books in the category are kept (their category becomes empty). */
export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  await db.category.delete({ where: { id: str(formData, 'id', 40) } }).catch(() => null);
  refreshSite();
  done('/admin/categories', 'deleted');
}

// ------------------------------------------------------------------ benefits

export async function saveBenefit(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const back = id ? `/admin/benefits/${id}` : '/admin/benefits/new';
  const title = str(formData, 'title', 80);
  const description = str(formData, 'description', 300);
  const iconInput = str(formData, 'icon', 30);
  const icon = ICON_KEYS.includes(iconInput) ? iconInput : 'star';
  const bookInput = str(formData, 'bookId', 40);
  const published = flag(formData, 'published');

  if (!title) bail(back, 'Title is required.');
  if (!description) bail(back, 'A short description is required.');

  const bookId = bookInput && (await db.book.findUnique({ where: { id: bookInput }, select: { id: true } })) ? bookInput : null;
  const existing = id ? await db.benefit.findUnique({ where: { id } }) : null;
  if (id && !existing) bail('/admin/benefits', 'That benefit no longer exists.');

  const file = formData.get('iconImage');
  let newIcon: string | null = null;
  let uploadError = '';
  if (hasFile(file)) {
    try {
      newIcon = await saveImage(file);
    } catch (e) {
      uploadError = errMessage(e);
    }
  }
  if (uploadError) bail(back, uploadError);
  const removeIcon = flag(formData, 'removeIconImage');

  let savedId = id;
  try {
    if (existing) {
      const iconImage = newIcon ?? (removeIcon ? null : existing.iconImage);
      // Moving to another book puts it at the end of that book's list.
      const sortOrder = existing.bookId === bookId ? existing.sortOrder : await nextOrder('benefit', bookId);
      await db.benefit.update({ where: { id }, data: { title, description, icon, iconImage, bookId, published, sortOrder } });
      if (iconImage !== existing.iconImage) await deleteImage(existing.iconImage);
    } else {
      const created = await db.benefit.create({
        data: { title, description, icon, iconImage: newIcon, bookId, published, sortOrder: await nextOrder('benefit', bookId) },
      });
      savedId = created.id;
    }
  } catch (e) {
    await deleteImage(newIcon);
    console.error('[saveBenefit]', e);
    bail(back, 'Could not save the benefit. Please try again.');
  }
  refreshSite();
  done(`/admin/benefits/${savedId}`);
}

export async function toggleBenefit(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const b = await db.benefit.findUnique({ where: { id }, select: { published: true } });
  if (b) await db.benefit.update({ where: { id }, data: { published: !b.published } });
  refreshSite();
  done(backTo(formData, '/admin/benefits'));
}

export async function moveBenefit(formData: FormData) {
  await requireAdmin();
  await moveItem('benefit', str(formData, 'id', 40), formData.get('dir') === 'up' ? 'up' : 'down');
  refreshSite();
  done(backTo(formData, '/admin/benefits'), 'moved');
}

export async function deleteBenefit(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const b = await db.benefit.findUnique({ where: { id }, select: { iconImage: true } });
  if (b) {
    await db.benefit.delete({ where: { id } });
    await deleteImage(b.iconImage);
  }
  refreshSite();
  done(backTo(formData, '/admin/benefits'), 'deleted');
}
