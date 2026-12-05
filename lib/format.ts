export function isHttpsUrl(url: string): boolean {
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}

/** "7500" -> "₦7,500"; anything else (e.g. "Free", "$12") is kept as typed. */
export function formatPrice(input: string): string {
  const v = input.trim();
  if (/^[\d,\s]+(\.\d+)?$/.test(v)) {
    const n = Number(v.replace(/[,\s]/g, ''));
    if (Number.isFinite(n)) return `₦${n.toLocaleString('en-NG', { maximumFractionDigits: 2 })}`;
  }
  return v;
}

export function truncate(text: string, max: number): string {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

export function isEmail(v: string): boolean {
  return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(d: Date): string {
  return d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
