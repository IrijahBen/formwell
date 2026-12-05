import { redirect } from 'next/navigation';
import { isAdmin } from '@/lib/auth';
import { login } from '../actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin login', robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdmin()) redirect('/admin');
  const { error } = await searchParams;
  return (
    <main className="login">
      <form action={login} className="login-card">
        <h1>Fromwell Admin</h1>
        <p className="muted">Sign in to manage your books and website.</p>
        {error === 'locked' ? (
          <p className="flash flash-error" role="alert">
            Too many attempts. Try again in 15 minutes.
          </p>
        ) : error ? (
          <p className="flash flash-error" role="alert">
            Wrong password.
          </p>
        ) : null}
        <label className="field">
          <span className="lbl">Password</span>
          <input type="password" name="password" required autoFocus autoComplete="current-password" />
        </label>
        <button className="abtn abtn-primary block" type="submit">
          Sign in
        </button>
      </form>
    </main>
  );
}
