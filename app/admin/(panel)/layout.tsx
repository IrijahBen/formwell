import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import AdminNav from '@/components/admin/AdminNav';
import { logout } from '../actions';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const unread = await db.contactMessage.count({ where: { read: false } });
  return (
    <div className="shell-admin">
      <AdminNav
        unread={unread}
        logout={
          <form action={logout}>
            <button type="submit" className="side-logout">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="m16 17 5-5-5-5M21 12H9" />
              </svg>
              <span>Logout</span>
            </button>
          </form>
        }
      />
      <main className="content">{children}</main>
    </div>
  );
}
