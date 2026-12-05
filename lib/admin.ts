import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

export function str(fd: FormData, key: string, max = 500): string {
  return String(fd.get(key) ?? '').trim().slice(0, max);
}
export function flag(fd: FormData, key: string): boolean {
  return fd.get(key) === 'on';
}

/** Where to return after an action. Only /admin paths are accepted (no open redirects). */
export function backTo(fd: FormData, fallback: string): string {
  const b = String(fd.get('back') ?? '');
  return /^\/admin(\/[\w\-./]*)?(\?[\w=&%\-.]*)?$/.test(b) ? b : fallback;
}

function withParam(path: string, key: string, value: string): string {
  const u = new URL(path, 'http://x');
  u.searchParams.delete('saved');
  u.searchParams.delete('error');
  u.searchParams.set(key, value);
  return `${u.pathname}${u.search}`;
}

/** Return to `path` with an error banner. */
export function bail(path: string, message: string): never {
  redirect(withParam(path, 'error', message));
}
/** Return to `path` with a success banner. */
export function done(path: string, message = '1'): never {
  redirect(withParam(path, 'saved', message));
}

/** Public pages are rendered per request; this also clears the client router cache. */
export function refreshSite() {
  revalidatePath('/', 'layout');
}

export function errMessage(e: unknown): string {
  return e instanceof Error ? e.message : 'Something went wrong.';
}
