import React, { useEffect, useRef, useState } from 'react';

/**
 * Lazy-loads an image only once it is near the viewport.
 *
 * - Uses IntersectionObserver (with a native `loading="lazy"` fallback).
 * - Reserves space via aspect-ratio to prevent layout shift (CLS).
 * - Shows a skeleton until the bitmap is decoded and fades it in.
 * - Falls back to the first letter of `alt` if the image fails to load.
 */
export default function LazyImage({
  src,
  alt = '',
  className = '',
  imgClassName = '',
  aspectRatio = '1 / 1',
  rootMargin = '200px',
  threshold = 0.01,
}) {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (inView) return undefined;
    const node = containerRef.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin, threshold },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [inView, rootMargin, threshold]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-slate-100 ${className}`}
      style={{ aspectRatio }}
    >
      {!loaded && !failed && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-slate-200 to-slate-100" />
      )}

      {inView && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}

      {failed && (
        <div className="absolute inset-0 flex items-center justify-center text-lg font-black text-slate-400">
          {(alt || '?').charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  );
}
