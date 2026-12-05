import Link from 'next/link';

export function Flash({ saved, error }: { saved?: string; error?: string }) {
  if (error) {
    return (
      <p className="flash flash-error" role="alert">
        {error.slice(0, 240)}
      </p>
    );
  }
  if (saved) {
    const text = saved === '1' ? 'Saved.' : saved === 'deleted' ? 'Deleted.' : saved === 'moved' ? 'Order updated.' : saved.slice(0, 120);
    return (
      <p className="flash flash-ok" role="status">
        {text}
      </p>
    );
  }
  return null;
}

export function PageHeader({ title, intro, action }: { title: string; intro?: string; action?: { href: string; label: string } }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
      </div>
      {action && (
        <Link href={action.href} className="abtn abtn-primary">
          + {action.label}
        </Link>
      )}
    </div>
  );
}

export function Badge({ on, yes = 'Published', no = 'Draft' }: { on: boolean; yes?: string; no?: string }) {
  return <span className={`badge ${on ? 'badge-on' : 'badge-off'}`}>{on ? yes : no}</span>;
}

export function Thumb({ file, alt }: { file?: string | null; alt: string }) {
  return file ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="thumb" src={`/uploads/${file}`} alt={alt} width={44} height={56} loading="lazy" />
  ) : (
    <span className="thumb thumb-empty" aria-hidden="true">
      –
    </span>
  );
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: { href: string; label: string } }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action && (
        <Link href={action.href} className="abtn abtn-primary">
          {action.label}
        </Link>
      )}
    </div>
  );
}

type SP = Promise<{ saved?: string; error?: string }>;
export type AdminSearchParams = SP;
