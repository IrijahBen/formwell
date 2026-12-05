'use server';

import { db } from '@/lib/db';
import { isEmail } from '@/lib/format';
import { allow, clientIp } from '@/lib/rate-limit';

/** `values` echoes what was typed after an error so the form does not lose it. */
export type FormState = { ok: boolean; message: string; values?: Record<string, string> };

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  // Hidden field that real visitors never fill in; bots do.
  if (String(formData.get('hp') ?? '') !== '') return { ok: true, message: 'Thank you for subscribing!' };

  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const values = { email };
  if (!isEmail(email)) return { ok: false, message: 'Please enter a valid email address.', values };

  const ip = await clientIp();
  if (!allow(`sub:${ip}`, 8, 60 * 60 * 1000)) return { ok: false, message: 'Too many attempts. Please try again later.', values };

  const source = String(formData.get('source') ?? '').replace(/[^a-z0-9-]/gi, '').slice(0, 30) || null;
  try {
    const existing = await db.newsletterSubscriber.findUnique({ where: { email }, select: { id: true } });
    if (existing) return { ok: false, message: 'This email is already subscribed.', values };
    await db.newsletterSubscriber.create({ data: { email, source } });
  } catch (e) {
    // A parallel request may have inserted the same address (unique constraint).
    if (typeof e === 'object' && e !== null && 'code' in e && (e as { code?: string }).code === 'P2002') {
      return { ok: false, message: 'This email is already subscribed.', values };
    }
    console.error('[subscribe]', e);
    return { ok: false, message: 'Something went wrong. Please try again.', values };
  }
  return { ok: true, message: 'Thank you for subscribing! We will keep you posted.' };
}

export async function sendMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  if (String(formData.get('hp') ?? '') !== '') return { ok: true, message: 'Thank you! Your message has been sent.' };

  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const subject = String(formData.get('subject') ?? '').trim();
  const message = String(formData.get('message') ?? '').trim();

  const values = { name, email, subject, message };
  if (name.length < 2 || name.length > 100) return { ok: false, message: 'Please enter your name.', values };
  if (!isEmail(email)) return { ok: false, message: 'Please enter a valid email address.', values };
  if (subject.length > 150) return { ok: false, message: 'The subject is too long (150 characters max).', values };
  if (message.length < 10) return { ok: false, message: 'Please write a message of at least 10 characters.', values };
  if (message.length > 4000) return { ok: false, message: 'Your message is too long (4,000 characters max).', values };

  const ip = await clientIp();
  if (!allow(`msg:${ip}`, 5, 60 * 60 * 1000)) return { ok: false, message: 'Too many messages. Please try again later.', values };

  try {
    await db.contactMessage.create({ data: { name, email, subject: subject || null, message } });
  } catch (e) {
    console.error('[contact]', e);
    return { ok: false, message: 'Something went wrong. Please try again.', values };
  }
  return { ok: true, message: 'Thank you! Your message has been sent.' };
}
