import { cache } from 'react';
import { db } from './db';
import { getSettings, type Settings } from './settings';
import { truncate } from './format';

/** Public ordering used everywhere: admin order first, newest first as the tie-break. */
export const BOOK_ORDER = [{ sortOrder: 'asc' as const }, { createdAt: 'desc' as const }];
export const ITEM_ORDER = [{ sortOrder: 'asc' as const }, { createdAt: 'desc' as const }];

export type PublicBook = {
  id: string;
  title: string;
  slug: string | null;
  blurb: string; // short description (falls back to a trimmed full description)
  price: string;
  selarUrl: string;
  externalUrl: string | null;
  cover: string | null;
  featured: boolean;
  category: { name: string; slug: string } | null;
};

export type PublicBenefit = { id: string; title: string; description: string; icon: string; iconImage: string | null };
export type PublicTestimonial = {
  id: string;
  name: string;
  description: string;
  image: string | null;
  rating: number | null;
  bookTitle: string | null;
};
export type PublicPreview = { id: string; image: string; description: string; bookTitle: string };

export function bookHref(b: { slug: string | null; id: string }): string {
  return `/books/${b.slug ?? b.id}`;
}

const cardSelect = {
  id: true,
  title: true,
  slug: true,
  shortDescription: true,
  description: true,
  price: true,
  selarUrl: true,
  externalUrl: true,
  cover: true,
  featured: true,
  category: { select: { name: true, slug: true, published: true } },
} as const;

type CardRow = {
  id: string;
  title: string;
  slug: string | null;
  shortDescription: string;
  description: string;
  price: string;
  selarUrl: string;
  externalUrl: string | null;
  cover: string | null;
  featured: boolean;
  category: { name: string; slug: string; published: boolean } | null;
};

export function toCard(r: CardRow): PublicBook {
  return {
    id: r.id,
    title: r.title,
    slug: r.slug,
    blurb: r.shortDescription.trim() || truncate(r.description, 150),
    price: r.price,
    selarUrl: r.selarUrl,
    externalUrl: r.externalUrl,
    cover: r.cover,
    featured: r.featured,
    // A hidden category behaves as if the book had none.
    category: r.category && r.category.published ? { name: r.category.name, slug: r.category.slug } : null,
  };
}

type TRow = {
  id: string;
  name: string;
  description: string;
  image: string | null;
  rating: number | null;
  book: { title: string } | null;
};
const toTestimonial = (t: TRow): PublicTestimonial => ({
  id: t.id,
  name: t.name,
  description: t.description,
  image: t.image,
  rating: t.rating,
  bookTitle: t.book?.title ?? null,
});

/** Visible testimonials: published, and not tied to a hidden book. */
const testimonialWhere = { published: true, OR: [{ bookId: null }, { book: { published: true } }] };

export type HomeData = {
  settings: Settings;
  hero: PublicBook | null;
  featured: PublicBook[];
  benefits: PublicBenefit[];
  testimonials: PublicTestimonial[];
  previews: PublicPreview[];
  hasBooks: boolean;
};

export const getHomeData = cache(async (): Promise<HomeData> => {
  const settings = await getSettings();
  const [rows, benefitRows, testimonialRows, previewRows] = await Promise.all([
    db.book.findMany({ where: { published: true }, orderBy: BOOK_ORDER, select: cardSelect }),
    db.benefit.findMany({
      where: { published: true },
      orderBy: ITEM_ORDER,
      select: { id: true, title: true, description: true, icon: true, iconImage: true, bookId: true },
    }),
    db.testimonial.findMany({
      where: testimonialWhere,
      orderBy: ITEM_ORDER,
      take: 12,
      select: { id: true, name: true, description: true, image: true, rating: true, book: { select: { title: true } } },
    }),
    db.bookPreview.findMany({
      where: { published: true, book: { published: true } },
      orderBy: ITEM_ORDER,
      take: 12,
      select: { id: true, image: true, description: true, book: { select: { title: true } } },
    }),
  ]);

  const books = rows.map(toCard);
  // Hero book: the one picked in Website Settings, else the first featured, else the first published.
  const hero =
    books.find((b) => b.id === settings.heroBookId) ?? books.find((b) => b.featured) ?? books[0] ?? null;

  const featuredOnly = books.filter((b) => b.featured);
  const featured = (featuredOnly.length > 0 ? featuredOnly : books).slice(0, featuredOnly.length > 0 ? 6 : 3);

  const benefits = benefitRows
    .filter((b) => b.bookId === null || b.bookId === hero?.id)
    .map((b) => ({ id: b.id, title: b.title, description: b.description, icon: b.icon, iconImage: b.iconImage }));

  return {
    settings,
    hero,
    featured,
    benefits,
    testimonials: testimonialRows.map(toTestimonial),
    previews: previewRows.map((p) => ({ id: p.id, image: p.image, description: p.description, bookTitle: p.book.title })),
    hasBooks: books.length > 0,
  };
});

export type BooksPageData = {
  settings: Settings;
  categories: { name: string; slug: string; count: number }[];
  total: number;
  filtered: boolean;
  groups: { key: string; name: string | null; books: PublicBook[] }[];
  results: PublicBook[];
};

export async function getBooksPageData(q: string, categorySlug: string): Promise<BooksPageData> {
  const settings = await getSettings();
  const [catRows, rows] = await Promise.all([
    db.category.findMany({ where: { published: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], select: { id: true, name: true, slug: true } }),
    db.book.findMany({ where: { published: true }, orderBy: BOOK_ORDER, select: cardSelect }),
  ]);
  const all = rows.map(toCard);

  const categories = catRows
    .map((c) => ({ name: c.name, slug: c.slug, count: all.filter((b) => b.category?.slug === c.slug).length }))
    .filter((c) => c.count > 0);

  const needle = q.trim().toLowerCase();
  const filtered = needle.length > 0 || categorySlug.length > 0;

  let results = all;
  if (categorySlug) results = results.filter((b) => b.category?.slug === categorySlug);
  if (needle) {
    const words = needle.split(/\s+/).filter(Boolean);
    results = results.filter((b) => {
      const hay = `${b.title} ${b.blurb} ${b.category?.name ?? ''}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }

  // Unfiltered view: one section per category, then everything uncategorised.
  const groups: BooksPageData['groups'] = [];
  if (!filtered) {
    for (const c of categories) {
      groups.push({ key: c.slug, name: c.name, books: all.filter((b) => b.category?.slug === c.slug) });
    }
    const rest = all.filter((b) => !b.category);
    if (rest.length > 0) groups.push({ key: 'other', name: groups.length > 0 ? 'More Books' : null, books: rest });
  }

  return { settings, categories, total: all.length, filtered, groups, results };
}

export const getBookDetail = cache(async (slugOrId: string) => {
  const settings = await getSettings();
  const book = await db.book.findFirst({
    where: { published: true, OR: [{ slug: slugOrId }, { id: slugOrId }] },
    include: {
      category: true,
      benefits: { where: { published: true }, orderBy: ITEM_ORDER },
      previews: { where: { published: true }, orderBy: ITEM_ORDER },
      testimonials: {
        where: { published: true },
        orderBy: ITEM_ORDER,
        select: { id: true, name: true, description: true, image: true, rating: true, book: { select: { title: true } } },
      },
    },
  });
  if (!book) return null;

  const sameCategory = book.categoryId
    ? await db.book.findMany({
        where: { published: true, id: { not: book.id }, categoryId: book.categoryId },
        orderBy: BOOK_ORDER,
        take: 3,
        select: cardSelect,
      })
    : [];
  let related = sameCategory.map(toCard);
  if (related.length < 3) {
    const more = await db.book.findMany({
      where: { published: true, id: { notIn: [book.id, ...related.map((r) => r.id)] } },
      orderBy: BOOK_ORDER,
      take: 3 - related.length,
      select: cardSelect,
    });
    related = [...related, ...more.map(toCard)];
  }

  // If the book has no benefits of its own, fall back to the general ones.
  let benefits = book.benefits;
  if (benefits.length === 0) {
    benefits = await db.benefit.findMany({ where: { published: true, bookId: null }, orderBy: ITEM_ORDER });
  }

  return {
    settings,
    book: {
      id: book.id,
      title: book.title,
      slug: book.slug,
      shortDescription: book.shortDescription,
      description: book.description,
      price: book.price,
      selarUrl: book.selarUrl,
      externalUrl: book.externalUrl,
      cover: book.cover,
      seoTitle: book.seoTitle,
      seoDescription: book.seoDescription,
      category: book.category && book.category.published ? { name: book.category.name, slug: book.category.slug } : null,
    },
    benefits: benefits.map((b) => ({ id: b.id, title: b.title, description: b.description, icon: b.icon, iconImage: b.iconImage })),
    previews: book.previews.map((p) => ({ id: p.id, image: p.image, description: p.description, bookTitle: book.title })),
    testimonials: book.testimonials.map(toTestimonial),
    related,
  };
});
