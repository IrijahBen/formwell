import { db } from './db';

export type Direction = 'up' | 'down';

function swapped(ids: string[], id: string, dir: Direction): string[] | null {
  const i = ids.indexOf(id);
  if (i < 0) return null;
  const j = dir === 'up' ? i - 1 : i + 1;
  if (j < 0 || j >= ids.length) return null;
  const next = ids.slice();
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

const ORDER = [{ sortOrder: 'asc' as const }, { createdAt: 'desc' as const }];

/**
 * Moves one item up or down inside its list and rewrites `sortOrder` as 0..n-1
 * for that list. Lists: all books / all categories / all testimonials, the
 * benefits of one book (or the general ones), the previews of one book.
 */
export async function moveItem(
  entity: 'book' | 'category' | 'testimonial' | 'benefit' | 'preview',
  id: string,
  dir: Direction,
): Promise<void> {
  let ids: string[] = [];
  let write: (id: string, order: number) => Promise<unknown> = async () => undefined;

  switch (entity) {
    case 'book':
      ids = (await db.book.findMany({ orderBy: ORDER, select: { id: true } })).map((r) => r.id);
      write = (rid, order) => db.book.update({ where: { id: rid }, data: { sortOrder: order } });
      break;
    case 'category':
      ids = (await db.category.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], select: { id: true } })).map((r) => r.id);
      write = (rid, order) => db.category.update({ where: { id: rid }, data: { sortOrder: order } });
      break;
    case 'testimonial':
      ids = (await db.testimonial.findMany({ orderBy: ORDER, select: { id: true } })).map((r) => r.id);
      write = (rid, order) => db.testimonial.update({ where: { id: rid }, data: { sortOrder: order } });
      break;
    case 'benefit': {
      const row = await db.benefit.findUnique({ where: { id }, select: { bookId: true } });
      if (!row) return;
      ids = (await db.benefit.findMany({ where: { bookId: row.bookId }, orderBy: ORDER, select: { id: true } })).map((r) => r.id);
      write = (rid, order) => db.benefit.update({ where: { id: rid }, data: { sortOrder: order } });
      break;
    }
    case 'preview': {
      const row = await db.bookPreview.findUnique({ where: { id }, select: { bookId: true } });
      if (!row) return;
      ids = (await db.bookPreview.findMany({ where: { bookId: row.bookId }, orderBy: ORDER, select: { id: true } })).map((r) => r.id);
      write = (rid, order) => db.bookPreview.update({ where: { id: rid }, data: { sortOrder: order } });
      break;
    }
  }

  const next = swapped(ids, id, dir);
  if (!next) return;
  for (let i = 0; i < next.length; i++) await write(next[i], i);
}

/** New items go to the end of their list. */
export async function nextOrder(entity: 'book' | 'category' | 'testimonial' | 'benefit' | 'preview', bookId?: string | null): Promise<number> {
  let max: number | null = null;
  switch (entity) {
    case 'book':
      max = (await db.book.aggregate({ _max: { sortOrder: true } }))._max.sortOrder;
      break;
    case 'category':
      max = (await db.category.aggregate({ _max: { sortOrder: true } }))._max.sortOrder;
      break;
    case 'testimonial':
      max = (await db.testimonial.aggregate({ _max: { sortOrder: true } }))._max.sortOrder;
      break;
    case 'benefit':
      max = (await db.benefit.aggregate({ where: { bookId: bookId ?? null }, _max: { sortOrder: true } }))._max.sortOrder;
      break;
    case 'preview':
      max = (await db.bookPreview.aggregate({ where: { bookId: bookId ?? undefined }, _max: { sortOrder: true } }))._max.sortOrder;
      break;
  }
  return (max ?? -1) + 1;
}
