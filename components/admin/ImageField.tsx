'use client';

import { useEffect, useId, useState } from 'react';
import SafeImage from '../SafeImage';

const MAX = 4 * 1024 * 1024;
const TYPES = ['image/png', 'image/jpeg', 'image/webp'];

type Props = {
  name: string;
  label: string;
  /** File name of the image currently stored (shown until a new file is chosen). */
  current?: string | null;
  hint?: string;
  multiple?: boolean;
  required?: boolean;
  /** When set, a "remove current image" checkbox with this field name is shown. */
  removeName?: string;
  maxFiles?: number;
};

/** File input with instant preview, client-side type/size checks and the current image. */
export default function ImageField({ name, label, current, hint, multiple = false, required = false, removeName, maxFiles = 3 }: Props) {
  const id = useId();
  const [urls, setUrls] = useState<string[]>([]);
  const [error, setError] = useState('');

  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const files = Array.from(input.files ?? []);
    setError('');
    if (files.length > maxFiles) {
      input.value = '';
      setUrls([]);
      setError(`Choose up to ${maxFiles} images at a time.`);
      return;
    }
    if (files.reduce((n, f) => n + f.size, 0) > MAX) {
      input.value = '';
      setUrls([]);
      setError('The images together must be 4 MB or less per upload. Compress them or upload fewer at a time.');
      return;
    }
    const bad = files.find((f) => !TYPES.includes(f.type) || f.size > MAX);
    if (bad) {
      input.value = '';
      setUrls([]);
      setError(!TYPES.includes(bad.type) ? `“${bad.name}” is not a PNG, JPG or WEBP image.` : `“${bad.name}” is larger than 4 MB.`);
      return;
    }
    setUrls(files.map((f) => URL.createObjectURL(f)));
  }

  return (
    <div className="imgfield">
      <label htmlFor={id} className="lbl">
        {label}
        {required && <span className="req"> *</span>}
      </label>
      <div className="imgfield-preview">
        {urls.length > 0 ? (
          urls.map((u) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={u} src={u} alt="New selection preview" />
          ))
        ) : current ? (
          <SafeImage src={`/uploads/${current}`} alt="Current image" fallback={<span>Image file missing</span>} />
        ) : (
          <span className="imgfield-empty">No image yet</span>
        )}
      </div>
      <input id={id} type="file" name={name} accept="image/png,image/jpeg,image/webp" multiple={multiple} required={required && !current} onChange={onChange} />
      {hint && <p className="hint">{hint}</p>}
      {error && (
        <p className="hint err" role="alert">
          {error}
        </p>
      )}
      {removeName && current && urls.length === 0 && (
        <label className="check">
          <input type="checkbox" name={removeName} /> Remove current image
        </label>
      )}
    </div>
  );
}
