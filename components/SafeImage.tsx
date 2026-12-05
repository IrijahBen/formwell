'use client';

import { useState } from 'react';

type Props = {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallback?: React.ReactNode;
  width?: number;
  height?: number;
  priority?: boolean;
};

/** An <img> that shows a tidy placeholder instead of a broken-image icon when the file is missing. */
export default function SafeImage({ src, alt, className = '', fallback, width, height, priority = false }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className={`img-fallback ${className}`} role="img" aria-label={alt}>
        {fallback ?? <span aria-hidden="true">{alt.slice(0, 2).toUpperCase()}</span>}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={(el) => {
        // The file may already have failed before React attached onError (server-rendered page).
        if (el && el.complete && el.naturalWidth === 0) setFailed(true);
      }}
      src={src}
      alt={alt}
      className={className}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : undefined}
      onError={() => setFailed(true)}
    />
  );
}
