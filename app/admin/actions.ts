'use server';

import { redirect } from 'next/navigation';
import { clearFailures, createSession, destroySession, loginAllowed, passwordMatches, recordFailure } from '@/lib/auth';

export async function login(formData: FormData) {
  const { ip, ok } = await loginAllowed();
  if (!ok) redirect('/admin/login?error=locked');
  if (!passwordMatches(String(formData.get('password') ?? ''))) {
    recordFailure(ip);
    redirect('/admin/login?error=1');
  }
  clearFailures(ip);
  await createSession();
  redirect('/admin');
}

export async function logout() {
  await destroySession();
  redirect('/admin/login');
}
