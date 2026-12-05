'use client';

import { useRef, useState } from 'react';
import SafeImage from './SafeImage';

export type PreviewItem = { id: string; image: string; description: string; bookTitle: string };

/** Scrollable row of page previews; clicking one opens it large in a dialog (Esc closes, arrows browse). */
export default function PreviewGallery({ items }: { items: PreviewItem[] }) {
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const current = items[index];

  function slide(dir: 1 | -1) {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  }
  function open(i: number) {
    setIndex(i);
    dialog.current?.showModal();
  }
  function step(dir: 1 | -1) {
    setIndex((i) => (i + dir + items.length) % items.length);
  }

  if (items.length === 0) return null;

  return (
    <div className="pv">
      <div className="pv-track" ref={track} role="list">
        {items.map((p, i) => (
          <div className="pv-item" role="listitem" key={p.id}>
            <button type="button" className="pv-tile" onClick={() => open(i)} aria-label={`Open preview: ${p.description || p.bookTitle}`}>
              <SafeImage src={`/uploads/${p.image}`} alt={`${p.bookTitle} page preview`} className="pv-img" />
              <span className="pv-zoom" aria-hidden="true">
                Click to enlarge
              </span>
            </button>
            <p className="pv-cap">
              <b>{p.bookTitle}</b>
              {p.description && <span>{p.description}</span>}
            </p>
          </div>
        ))}
      </div>

      {items.length > 1 && (
        <div className="pv-arrows">
          <button type="button" className="pv-arrow" onClick={() => slide(-1)} aria-label="Scroll previews left">
            ‹
          </button>
          <button type="button" className="pv-arrow" onClick={() => slide(1)} aria-label="Scroll previews right">
            ›
          </button>
        </div>
      )}

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Book page preview"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') step(-1);
          if (e.key === 'ArrowRight') step(1);
        }}
      >
        {current && (
          <div className="lb-inner">
            <button type="button" className="lb-close" onClick={() => dialog.current?.close()} aria-label="Close preview">
              ×
            </button>
            <SafeImage src={`/uploads/${current.image}`} alt={`${current.bookTitle} page preview`} className="lb-img" />
            <p className="lb-cap">
              <b>{current.bookTitle}</b>
              {current.description && <span> · {current.description}</span>}
            </p>
            {items.length > 1 && (
              <div className="lb-nav">
                <button type="button" className="pv-arrow" onClick={() => step(-1)} aria-label="Previous preview">
                  ‹
                </button>
                <span>
                  {index + 1} / {items.length}
                </span>
                <button type="button" className="pv-arrow" onClick={() => step(1)} aria-label="Next preview">
                  ›
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
