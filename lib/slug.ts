export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

/** Returns `base`, or `base-2`, `base-3`… until `taken` says the slug is free. */
export async function uniqueSlug(
  base: string,
  taken: (slug: string) => Promise<boolean>,
  fallback = 'item',
): Promise<string> {
  const root = slugify(base) || fallback;
  let slug = root;
  for (let i = 2; i < 500; i++) {
    if (!(await taken(slug))) return slug;
    slug = `${root}-${i}`;
  }
  return `${root}-${Date.now().toString(36)}`;
}
