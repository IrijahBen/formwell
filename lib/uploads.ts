<<<<<<< HEAD
=======
import { put, del } from '@vercel/blob';
>>>>>>> 24de05156a0b32c53d62c0cf60f523e73edbe2ad
import { randomUUID } from 'node:crypto';
import { db } from './db';

<<<<<<< HEAD
// Images are stored in the database (StoredImage table, e.g. on Neon). Vercel rejects
// request bodies over ~4.5 MB, and that limit covers all images in one submit combined.
=======
// Vercel functions reject request bodies over ~4.5 MB, so keep this under that.
>>>>>>> 24de05156a0b32c53d62c0cf60f523e73edbe2ad
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const FILE_RE = /^[a-f0-9-]{36}\.(png|jpg|webp)$/;

export const MIME: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
};

<<<<<<< HEAD
=======
/** Kept only so the legacy app/uploads/[file]/route.ts still compiles. Not used for storage anymore. */
export function uploadDir() {
  return '/tmp';
}

>>>>>>> 24de05156a0b32c53d62c0cf60f523e73edbe2ad
/** Detect the real image type from the file's first bytes (never trust the browser's mime type). */
function sniff(buf: Buffer): 'png' | 'jpg' | 'webp' | null {
  if (buf.length > 12 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length > 12 && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

<<<<<<< HEAD
/** Validates (size + real file type), stores the image in the database, returns its file name. */
=======
/** Validates (size + real file type), uploads to Vercel Blob, returns the public URL to store in the DB. */
>>>>>>> 24de05156a0b32c53d62c0cf60f523e73edbe2ad
export async function saveImage(file: File): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Each image must be 4 MB or smaller.');
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniff(buf);
  if (!ext) throw new Error('Images must be PNG, JPG or WEBP files.');
<<<<<<< HEAD
  const name = `${randomUUID()}.${ext}`;
  await db.storedImage.create({ data: { id: name, mime: MIME[ext], data: buf } });
  return name;
=======
  const blob = await put(`uploads/${randomUUID()}.${ext}`, buf, {
    access: 'public',
    contentType: MIME[ext],
    addRandomSuffix: false,
  });
  return blob.url;
>>>>>>> 24de05156a0b32c53d62c0cf60f523e73edbe2ad
}

export async function deleteImage(name?: string | null) {
  // Only Blob URLs can be deleted; old local file names no longer exist on Vercel.
  if (!name || !name.startsWith('http')) return;
  try {
<<<<<<< HEAD
    await db.storedImage.deleteMany({ where: { id: name } });
=======
    await del(name);
>>>>>>> 24de05156a0b32c53d62c0cf60f523e73edbe2ad
  } catch {
    /* already gone */
  }
}

export async function deleteImages(names: (string | null | undefined)[]) {
  await Promise.all(names.map((n) => deleteImage(n)));
}

/** Public URL for a stored image. */
export function imageUrl(name?: string | null): string | null {
  if (!name) return null;
  return name.startsWith('http') ? name : `/uploads/${name}`;
}

/** True when the form field holds a newly chosen file. */
export function hasFile(v: FormDataEntryValue | null): v is File {
  return v instanceof File && v.size > 0;
}
