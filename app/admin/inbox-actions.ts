'use server';

import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { backTo, done, str } from '@/lib/admin';

export async function deleteSubscriber(formData: FormData) {
  await requireAdmin();
  await db.newsletterSubscriber.delete({ where: { id: str(formData, 'id', 40) } }).catch(() => null);
  done(backTo(formData, '/admin/subscribers'), 'deleted');
}

export async function toggleMessageRead(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id', 40);
  const m = await db.contactMessage.findUnique({ where: { id }, select: { read: true } });
  if (m) await db.contactMessage.update({ where: { id }, data: { read: !m.read } });
  done(backTo(formData, '/admin/messages'));
}

export async function markAllRead() {
  await requireAdmin();
  await db.contactMessage.updateMany({ where: { read: false }, data: { read: true } });
  done('/admin/messages');
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  await db.contactMessage.delete({ where: { id: str(formData, 'id', 40) } }).catch(() => null);
  done(backTo(formData, '/admin/messages'), 'deleted');
}
