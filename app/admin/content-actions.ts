'use server';

import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { bail, backTo, done, errMessage, flag, refreshSite, str } from '@/lib/admin';
import { moveItem, nextOrder } from '@/lib/reorder';
import { deleteImage, deleteImages, hasFile, saveImage } from '@/lib/uploads';

async function validBookId(input: string): Promise<string | null> {
  if (!input) return null;
  const b = await db.book.findUnique({ where: { id: input }, select: { id: true } });
  return b ? b.id : null;
}

// -------------------------------------------------------------- testimonials

export async function saveTestimonial(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const back = id ? `/admin/testimonials/${id}` : '/admin/testimonials/new';
  const name = str(formData, 'name', 100);
  const description = str(formData, 'description', 1500);
  const ratingInput = Number(str(formData, 'rating', 2));
  const rating = Number.isInteger(ratingInput) && ratingInput >= 1 && ratingInput <= 5 ? ratingInput : null;
  const published = flag(formData, 'published');

  if (!name) bail(back, 'Customer name is required.');
  if (!description) bail(back, 'Testimonial text is required.');

  const bookId = await validBookId(str(formData, 'bookId', 40));
  const existing = id ? await db.testimonial.findUnique({ where: { id } }) : null;
  if (id && !existing) bail('/admin/testimonials', 'That testimonial no longer exists.');

  const file = formData.get('image');
  let newImage: string | null = null;
  let uploadError = '';
  if (hasFile(file)) {
    try {
      newImage = await saveImage(file);
    } catch (e) {
      uploadError = errMessage(e);
    }
  }
  if (uploadError) bail(back, uploadError);
  const removeImage = flag(formData, 'removeImage');

  let savedId = id;
  try {
    if (existing) {
      const image = newImage ?? (removeImage ? null : existing.image);
      await db.testimonial.update({ where: { id }, data: { name, description, rating, bookId, published, image } });
      if (image !== existing.image) await deleteImage(existing.image);
    } else {
      const created = await db.testimonial.create({
        data: { name, description, rating, bookId, published, image: newImage, sortOrder: await nextOrder('testimonial') },
      });
      savedId = created.id;
    }
  } catch (e) {
    await deleteImage(newImage);
    console.error('[saveTestimonial]', e);
    bail(back, 'Could not save the testimonial. Please try again.');
  }
  refreshSite();
  done(`/admin/testimonials/${savedId}`);
}

export async function toggleTestimonial(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const t = await db.testimonial.findUnique({ where: { id }, select: { published: true } });
  if (t) await db.testimonial.update({ where: { id }, data: { published: !t.published } });
  refreshSite();
  done(backTo(formData, '/admin/testimonials'));
}

export async function moveTestimonial(formData: FormData) {
  await requireAdmin();
  await moveItem('testimonial', str(formData, 'id', 40), formData.get('dir') === 'up' ? 'up' : 'down');
  refreshSite();
  done(backTo(formData, '/admin/testimonials'), 'moved');
}

export async function deleteTestimonial(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const t = await db.testimonial.findUnique({ where: { id }, select: { image: true } });
  if (t) {
    await db.testimonial.delete({ where: { id } });
    await deleteImage(t.image);
  }
  refreshSite();
  done(backTo(formData, '/admin/testimonials'), 'deleted');
}

// ------------------------------------------------------------------ previews

const MAX_BATCH = 3;

export async function savePreview(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const back = id ? `/admin/previews/${id}` : '/admin/previews/new';
  const description = str(formData, 'description', 200);
  const published = flag(formData, 'published');

  const bookId = await validBookId(str(formData, 'bookId', 40));
  if (!bookId) bail(back, 'Choose the book this preview belongs to.');

  if (id) {
    const existing = await db.bookPreview.findUnique({ where: { id } });
    if (!existing) bail('/admin/previews', 'That preview no longer exists.');
    const file = formData.get('image');
    let newImage: string | null = null;
    let uploadError = '';
    if (hasFile(file)) {
      try {
        newImage = await saveImage(file);
      } catch (e) {
        uploadError = errMessage(e);
      }
    }
    if (uploadError) bail(back, uploadError);
    try {
      const sortOrder = existing.bookId === bookId ? existing.sortOrder : await nextOrder('preview', bookId);
      await db.bookPreview.update({ where: { id }, data: { description, published, bookId, sortOrder, ...(newImage ? { image: newImage } : {}) } });
      if (newImage) await deleteImage(existing.image);
    } catch (e) {
      await deleteImage(newImage);
      console.error('[savePreview]', e);
      bail(back, 'Could not save the preview. Please try again.');
    }
    refreshSite();
    done(back);
  }

  // New: one or several images, each becoming its own preview.
  const files = formData.getAll('images').filter(hasFile);
  if (files.length === 0) bail(back, 'Choose at least one image.');
  if (files.length > MAX_BATCH) bail(back, `Upload up to ${MAX_BATCH} images at a time.`);
  if (files.reduce((n, f) => n + f.size, 0) > 4 * 1024 * 1024) bail(back, 'The images together must be 4 MB or less per upload. Compress them or upload fewer at a time.');

  const saved: string[] = [];
  let uploadError = '';
  for (const f of files) {
    try {
      saved.push(await saveImage(f));
    } catch (e) {
      uploadError = errMessage(e);
      break;
    }
  }
  if (uploadError) {
    await deleteImages(saved);
    bail(back, uploadError);
  }

  try {
    let order = await nextOrder('preview', bookId);
    for (const image of saved) {
      await db.bookPreview.create({ data: { bookId, image, description, published, sortOrder: order++ } });
    }
  } catch (e) {
    await deleteImages(saved);
    console.error('[savePreview]', e);
    bail(back, 'Could not save the previews. Please try again.');
  }
  refreshSite();
  done(`/admin/previews?book=${bookId}`, saved.length === 1 ? '1' : `${saved.length} previews added`);
}

export async function togglePreview(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const p = await db.bookPreview.findUnique({ where: { id }, select: { published: true } });
  if (p) await db.bookPreview.update({ where: { id }, data: { published: !p.published } });
  refreshSite();
  done(backTo(formData, '/admin/previews'));
}

export async function movePreview(formData: FormData) {
  await requireAdmin();
  await moveItem('preview', str(formData, 'id', 40), formData.get('dir') === 'up' ? 'up' : 'down');
  refreshSite();
  done(backTo(formData, '/admin/previews'), 'moved');
}

export async function deletePreview(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const p = await db.bookPreview.findUnique({ where: { id }, select: { image: true } });
  if (p) {
    await db.bookPreview.delete({ where: { id } });
    await deleteImage(p.image);
  }
  refreshSite();
  done(backTo(formData, '/admin/previews'), 'deleted');
}
