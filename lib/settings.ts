import { cache } from 'react';
import { db } from './db';

/** Text settings an admin can edit. Keep in sync with prisma/schema.prisma (SiteSettings). */
export const TEXT_KEYS = [
  'siteName',
  'heroEyebrow',
  'heroHeadline',
  'heroDescription',
  'heroCtaText',
  'heroSecondaryCtaText',
  'benefitsEyebrow',
  'benefitsHeading',
  'whyEyebrow',
  'whyHeading',
  'whyBody',
  'whyPoints',
  'whyCtaText',
  'featuredHeading',
  'testimonialsHeading',
  'previewsHeading',
  'previewsIntro',
  'ctaHeadline',
  'ctaDescription',
  'ctaButtonText',
  'newsletterHeading',
  'newsletterText',
  'contactHeading',
  'contactIntro',
  'contactEmail',
  'contactPhone',
  'instagramUrl',
  'facebookUrl',
  'twitterUrl',
  'tiktokUrl',
  'youtubeUrl',
  'footerText',
  'seoTitle',
  'seoDescription',
] as const;

export type TextKey = (typeof TEXT_KEYS)[number];

/** Fields that may legitimately be left empty (nothing is shown when blank). */
export const OPTIONAL_KEYS: readonly TextKey[] = [
  'heroDescription',
  'whyPoints',
  'contactEmail',
  'contactPhone',
  'instagramUrl',
  'facebookUrl',
  'twitterUrl',
  'tiktokUrl',
  'youtubeUrl',
  'footerText',
];

export const SOCIAL_KEYS = ['instagramUrl', 'facebookUrl', 'twitterUrl', 'tiktokUrl', 'youtubeUrl'] as const;

/** Default copy, used until an admin saves their own text. */
export const DEFAULTS: Record<TextKey, string> = {
  siteName: 'Fromwell',
  heroEyebrow: "Let's make the best investment",
  heroHeadline: 'There Is No Friend As Loyal As A Book',
  heroDescription: '',
  heroCtaText: 'Get Your Copy',
  heroSecondaryCtaText: 'Explore Books',
  benefitsEyebrow: 'Why read it',
  benefitsHeading: "What You'll Gain From This Book",
  whyEyebrow: 'Why this book',
  whyHeading: 'Why Read This Book?',
  whyBody:
    'Great books do more than inform. They change the way you think and act. This one is written to be practical, honest and easy to put to work from the very first chapter.',
  whyPoints:
    'Clear, practical guidance you can act on today\nWritten to be read in short, focused sittings\nInstant digital delivery to your email through Selar',
  whyCtaText: 'Get Your Copy',
  featuredHeading: 'Featured Books',
  testimonialsHeading: 'What Readers Are Saying',
  previewsHeading: 'Take a Look Inside',
  previewsIntro: 'Read a few sample pages for free before you decide.',
  ctaHeadline: 'Ready to start reading?',
  ctaDescription: 'Get your copy today and take the first step. Your book is delivered instantly after checkout on Selar.',
  ctaButtonText: 'Get Your Copy',
  newsletterHeading: 'Get book announcements and updates',
  newsletterText: 'Join the list to hear about new books, previews and special offers. No spam, unsubscribe any time.',
  contactHeading: 'Get in touch',
  contactIntro: 'Questions about a book or your order? Send a message and we will get back to you.',
  contactEmail: '',
  contactPhone: '',
  instagramUrl: '',
  facebookUrl: '',
  twitterUrl: '',
  tiktokUrl: '',
  youtubeUrl: '',
  footerText: 'Digital books, delivered through Selar.',
  seoTitle: 'Fromwell | Books worth reading',
  seoDescription:
    'Discover practical books, read free previews and get your copy instantly through Selar.',
};

export type Settings = Record<TextKey, string> & {
  heroBookId: string | null;
  whyImage: string | null;
};

type Row = Partial<Record<TextKey, string>> & { heroBookId?: string | null; whyImage?: string | null };

export function mergeSettings(row: Row | null): Settings {
  const out = { ...DEFAULTS } as Record<TextKey, string>;
  if (row) {
    for (const k of TEXT_KEYS) {
      const v = row[k];
      if (OPTIONAL_KEYS.includes(k)) {
        // Optional fields: once settings are saved, blank really means blank.
        if (typeof v === 'string') out[k] = v;
      } else if (typeof v === 'string' && v.trim() !== '') {
        out[k] = v;
      }
    }
  }
  return { ...out, heroBookId: row?.heroBookId ?? null, whyImage: row?.whyImage ?? null };
}

/** Never throws: if the database is unreachable the default copy is used. */
export const getSettings = cache(async (): Promise<Settings> => {
  try {
    const row = await db.siteSettings.findUnique({ where: { id: 'main' } });
    return mergeSettings(row);
  } catch (e) {
    console.error('[settings] could not load site settings, using defaults', e);
    return mergeSettings(null);
  }
});

export function splitPoints(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8);
}
