import { PrismaClient } from '@prisma/client';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const db = new PrismaClient();

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);

const truncate = (s: string, n: number) => {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
};

/** Safe to run any time: only fills in what is missing and never overwrites existing content. */
async function main() {
  // 0. Images that were saved on disk by earlier versions move into the database (StoredImage),
  //    keeping the same file names, so existing covers and photos keep working.
  const mimeOf: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };
  let imported = 0;
  for (const dir of [path.resolve(process.env.UPLOAD_DIR || './uploads'), path.resolve('app/uploads/[file]')]) {
    if (!existsSync(dir)) continue;
    for (const name of readdirSync(dir)) {
      const m = /^[a-f0-9-]{36}\.(png|jpg|webp)$/.exec(name);
      if (!m || (await db.storedImage.findUnique({ where: { id: name }, select: { id: true } }))) continue;
      await db.storedImage.create({ data: { id: name, mime: mimeOf[m[1]], data: readFileSync(path.join(dir, name)) } });
      imported++;
    }
  }
  if (imported > 0) console.log(`Moved ${imported} existing image(s) into the database.`);

  // 1. Books created before slugs / short descriptions existed.
  const legacy = await db.book.findMany({ where: { OR: [{ slug: null }, { shortDescription: '' }] } });
  for (const b of legacy) {
    let slug = b.slug;
    if (!slug) {
      const base = slugify(b.title) || 'book';
      slug = base;
      for (let i = 2; await db.book.findUnique({ where: { slug } }); i++) slug = `${base}-${i}`;
    }
    await db.book.update({
      where: { id: b.id },
      data: { slug, shortDescription: b.shortDescription || truncate(b.description, 160) },
    });
  }
  if (legacy.length > 0) console.log(`Updated ${legacy.length} existing book(s) with a slug and short description.`);

  // 2. Starter categories (only on a fresh install).
  if ((await db.category.count()) === 0) {
    const names = ['Health & Fitness', 'Personal Development', 'Business', 'Motivation', 'Lifestyle', 'Education'];
    for (let i = 0; i < names.length; i++) {
      await db.category.create({ data: { name: names[i], slug: slugify(names[i]), sortOrder: i } });
    }
    console.log('Created starter categories (edit them in the admin).');
  }

  // 3. Starter "What you'll gain" cards (only when there are none).
  if ((await db.benefit.count()) === 0) {
    const items = [
      ['Personal Growth', 'Build habits and self-awareness that keep compounding long after the last page.', 'growth'],
      ['Motivation', 'Find a clear reason to start today and the energy to keep going.', 'motivation'],
      ['Practical Experience', 'Learn by doing, with exercises and examples you can use immediately.', 'experience'],
      ['Goal Achievement', 'Turn vague wishes into clear goals, with a plan to reach them.', 'goals'],
      ['Better Decision-Making', 'Think clearly under pressure and choose with confidence.', 'decisions'],
      ['Improved Mindset', 'Replace limiting beliefs with ones that move you forward.', 'mindset'],
    ];
    for (let i = 0; i < items.length; i++) {
      await db.benefit.create({ data: { title: items[i][0], description: items[i][1], icon: items[i][2], sortOrder: i } });
    }
    console.log('Created starter benefits (edit them in the admin).');
  }

  // 4. First book (only on a fresh install).
  if ((await db.book.count()) === 0) {
    const cover = `${randomUUID()}.webp`;
    await db.storedImage.create({ data: { id: cover, mime: 'image/webp', data: readFileSync(path.resolve('public/cover.webp')) } });
    const category = await db.category.findUnique({ where: { slug: 'health-fitness' } });
    const description =
      'A practical 30-day home fitness guide for men. Four structured workout routines, a 30-day workout and recovery schedule, exercise instructions, Nigerian-food nutrition guidance with a 7-day meal plan, and progress trackers. No gym membership. No workout equipment.';
    await db.book.create({
      data: {
        title: '30 Days to FormWell Abs',
        slug: '30-days-to-formwell-abs',
        shortDescription: 'A practical 30-day home fitness guide for men: four routines, a daily schedule and a Nigerian-food meal plan.',
        description,
        price: '₦7,500',
        selarUrl: process.env.DEFAULT_SELAR_URL || 'https://selar.com/30daysabs',
        cover,
        published: true,
        featured: true,
        categoryId: category?.id ?? null,
      },
    });
    console.log('Seeded: 30 Days to FormWell Abs');
  }
}

main().finally(() => db.$disconnect());
