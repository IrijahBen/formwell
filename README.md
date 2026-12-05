# Fromwell

A premium book-promotion website that sends visitors to Selar to buy. Visitors browse books, read benefits and testimonials, look inside with free previews, then click **Get Your Copy**, which opens that book's own Selar page. There is no internal checkout.

Built with Next.js 16, React 19, TypeScript, Prisma and PostgreSQL (Server Actions for all mutations).

## Public site
- `/` Home: hero (featured book), What You'll Gain, Why Read This Book, Featured Books, Testimonials, Free Previews, Call to action, Newsletter, Contact.
- `/books` All books, grouped by category, with search and category filters.
- `/books/[slug]` Book page: cover, description, price, benefits, previews, testimonials, related books, Selar button.

## Admin (`/admin`)
Dashboard, Books, Categories, Benefits, Testimonials, Book Previews, Newsletter Subscribers (CSV export), Contact Messages, Website Settings. The dashboard also shows **Selar button clicks** (outbound clicks only; completed purchases happen on Selar and are not tracked).

## Setup
```bash
npm install
cp .env.example .env        # then edit DATABASE_URL, ADMIN_PASSWORD, SESSION_SECRET, SITE_URL
npm run setup               # prisma db push + safe seed
npm run dev                 # http://localhost:3000  (admin: /admin)
```

Production: `npm run build && npm start`. On Vercel, set the same environment variables and use your Neon `DATABASE_URL`.

### Environment variables
| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `ADMIN_PASSWORD` | Admin login password |
| `SESSION_SECRET` | 16+ random characters, signs the admin cookie |
| `SITE_URL` | Public URL (used for share links) |
| `COOKIE_SECURE` | Set `false` only when serving over plain http |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta Pixel ID (optional) |
| `DEFAULT_SELAR_URL` | Only used by the seed when it creates the first book |

## Upgrading an existing database
All schema changes are additive, so `npm run setup` (`prisma db push`) keeps your books, testimonials and uploads:
- `Book` gains slug, short description, optional external URL, category, sort order and SEO fields.
- `Testimonial` gains rating, book link, sort order; its image becomes optional.
- New tables: `StoredImage`, `Category`, `Benefit`, `BookPreview`, `NewsletterSubscriber`, `ContactMessage`, `SelarClick`, `SiteSettings`.

The seed then gives existing books a slug and short description, and only on an empty database adds starter categories, benefits and the first book. Existing data is never overwritten.

Admin URLs changed (`/admin/books`, `/admin/books/[id]`, `/admin/testimonials/...`).
Multiple books can now be featured; the hero book is chosen in Website Settings.

## Notes
- Images are stored in the database (`StoredImage` table, so they work on Neon/Vercel with no file storage) and served from `/uploads/<name>`. PNG, JPG or WEBP, 4 MB per upload in total (Vercel's request limit); the file type is checked from the file contents. `npm run setup` also moves any images from older disk-based versions into the table.
- Fonts (Playfair Display, Inter) are downloaded by `next build`, so the build machine needs internet access.
- The Meta Pixel is skipped on `/admin`, and Selar clicks also send an `InitiateCheckout` event to Meta.
