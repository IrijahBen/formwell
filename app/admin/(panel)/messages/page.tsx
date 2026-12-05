import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { deleteMessage, markAllRead, toggleMessageRead } from '@/app/admin/inbox-actions';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { Empty, Flash, PageHeader, type AdminSearchParams } from '@/components/admin/ui';
import { formatDateTime } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Contact messages' };

export default async function MessagesAdmin({ searchParams }: { searchParams: AdminSearchParams }) {
  await requireAdmin();
  const { saved, error } = await searchParams;
  const messages = await db.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
  const unread = messages.filter((m) => !m.read).length;

  return (
    <>
      <PageHeader title="Contact messages" intro={unread > 0 ? `${unread} unread` : 'Messages sent through the contact form.'} />
      <Flash saved={saved} error={error} />

      {unread > 0 && (
        <form action={markAllRead} style={{ marginBottom: 14 }}>
          <button className="abtn" type="submit">
            Mark all as read
          </button>
        </form>
      )}

      {messages.length === 0 ? (
        <Empty title="No messages yet" text="Messages from the website’s contact form will appear here." />
      ) : (
        <div className="msg-list">
          {messages.map((m) => (
            <details key={m.id} className={`msg${m.read ? '' : ' unread'}`}>
              <summary>
                <span>
                  <b>{m.name}</b> <span className="muted">&lt;{m.email}&gt;</span>
                  <br />
                  {m.subject || m.message.slice(0, 90)}
                </span>
                <small>{formatDateTime(m.createdAt)}</small>
              </summary>
              <div className="msg-body">
                <p>{m.message}</p>
                <div className="form-actions">
                  <a className="abtn abtn-primary" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Your message'}`)}`}>
                    Reply by email
                  </a>
                  <form action={toggleMessageRead}>
                    <input type="hidden" name="id" value={m.id} />
                    <button className="abtn" type="submit">
                      {m.read ? 'Mark unread' : 'Mark read'}
                    </button>
                  </form>
                  <form action={deleteMessage}>
                    <input type="hidden" name="id" value={m.id} />
                    <ConfirmButton message="Delete this message?" className="abtn abtn-danger">
                      Delete
                    </ConfirmButton>
                  </form>
                </div>
              </div>
            </details>
          ))}
        </div>
      )}
    </>
  );
}
