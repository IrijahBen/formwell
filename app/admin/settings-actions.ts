'use server';

import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { bail, done, errMessage, flag, refreshSite, str } from '@/lib/admin';
import { isEmail, isHttpsUrl } from '@/lib/format';
import { OPTIONAL_KEYS, SOCIAL_KEYS, TEXT_KEYS, type TextKey } from '@/lib/settings';
import { deleteImage, hasFile, saveImage } from '@/lib/uploads';

const BACK = '/admin/settings';
const LONG: TextKey[] = ['whyBody', 'ctaDescription', 'newsletterText', 'contactIntro', 'previewsIntro', 'seoDescription', 'heroDescription', 'whyPoints'];

export async function saveSettings(formData: FormData) {
  await requireAdmin();

  const data: Partial<Record<TextKey, string>> = {};
  for (const key of TEXT_KEYS) {
    data[key] = str(formData, key, LONG.includes(key) ? 2000 : 200);
    if (!OPTIONAL_KEYS.includes(key) && !data[key]) bail(BACK, 'Please fill in every field that is not marked optional.');
  }
  for (const key of SOCIAL_KEYS) {
    const v = data[key];
    if (v && !isHttpsUrl(v)) bail(BACK, 'Social media links must be full https:// URLs.');
  }
  if (data.contactEmail && !isEmail(data.contactEmail)) bail(BACK, 'The contact email address is not valid.');

  const heroInput = str(formData, 'heroBookId', 40);
  const hero = heroInput ? await db.book.findUnique({ where: { id: heroInput }, select: { id: true } }) : null;

  const existing = await db.siteSettings.findUnique({ where: { id: 'main' }, select: { whyImage: true } });
  const file = formData.get('whyImage');
  let newImage: string | null = null;
  let uploadError = '';
  if (hasFile(file)) {
    try {
      newImage = await saveImage(file);
    } catch (e) {
      uploadError = errMessage(e);
    }
  }
  if (uploadError) bail(BACK, uploadError);
  const whyImage = newImage ?? (flag(formData, 'removeWhyImage') ? null : (existing?.whyImage ?? null));

  const row = { ...data, heroBookId: hero?.id ?? null, whyImage };
  try {
    await db.siteSettings.upsert({ where: { id: 'main' }, update: row, create: { id: 'main', ...row } });
    if (existing?.whyImage && existing.whyImage !== whyImage) await deleteImage(existing.whyImage);
  } catch (e) {
    await deleteImage(newImage);
    console.error('[saveSettings]', e);
    bail(BACK, 'Could not save the settings. Please try again.');
  }
  refreshSite();
  done(BACK);
}
