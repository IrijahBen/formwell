/** Built-in benefit icons. Each value is the inner SVG markup of a 24x24 stroke icon. */
export const ICONS: Record<string, { label: string; svg: string }> = {
  growth: { label: 'Growth', svg: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>' },
  motivation: { label: 'Motivation', svg: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/>' },
  experience: { label: 'Experience', svg: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>' },
  goals: { label: 'Goals', svg: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>' },
  decisions: { label: 'Decisions', svg: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2z"/>' },
  mindset: { label: 'Mindset', svg: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>' },
  vision: { label: 'Vision', svg: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' },
  heart: { label: 'Heart', svg: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>' },
  star: { label: 'Star', svg: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3z"/>' },
  book: { label: 'Book', svg: '<path d="M12 6c-2-1.5-4.5-2-8-2v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4c-3.5 0-6 .5-8 2z"/><path d="M12 6v14"/>' },
  clock: { label: 'Time', svg: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>' },
  shield: { label: 'Confidence', svg: '<path d="M12 3 4 6v6c0 4.5 3.2 8 8 9 4.8-1 8-4.5 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/>' },
  users: { label: 'Community', svg: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>' },
  award: { label: 'Achievement', svg: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>' },
  rocket: { label: 'Launch', svg: '<path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2"/><path d="M12 15 9 12c1-4 4-8 11-9 0 7-4 11-8 12z"/><circle cx="15" cy="9" r="1.5"/>' },
  key: { label: 'Key insight', svg: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3M14 9l2 2"/>' },
};

export const ICON_KEYS = Object.keys(ICONS);

export function iconSvg(key: string): string {
  return (ICONS[key] ?? ICONS.star).svg;
}
