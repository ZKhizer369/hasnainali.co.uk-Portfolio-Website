import { useEffect, useRef, useState } from 'react';
import { webpSourceSet } from '../../imageDelivery';

const placeholder = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAADUlEQVQImWNgYGBgAAAABQABh6FO1AAAAABJRU5ErkJggg==';
const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export function DeferredVenturePicture({ src, sizes, alt, contain, active, front, onReady }: {
  src: string;
  sizes: string;
  alt: string;
  contain: boolean;
  active: boolean;
  front: boolean;
  onReady: (available: boolean) => void;
}) {
  const imageRef = useRef<HTMLImageElement>(null);
  const [fallback, setFallback] = useState(false);
  const sourceSet = webpSourceSet(src);
  const imageClass = `pointer-events-none block size-full select-none ${contain ? 'object-contain' : 'object-cover'}`;
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  useEffect(() => {
    const image = imageRef.current;
    if (!active || !image) return;
    let disposed = false;
    const settle = async (event?: Event) => {
      // A stale placeholder load can arrive after activation. Its complete flag
      // and 1px natural width must never unlock a carousel.
      if (image.currentSrc.startsWith('data:') || !image.complete) return;
      if (!image.currentSrc && event?.type !== 'error') return;
      if (image.naturalWidth > 0) await image.decode?.().catch(() => undefined);
      if (disposed || image.currentSrc.startsWith('data:')) return;
      if (image.naturalWidth === 0 && !fallback) setFallback(true);
      else readyRef.current(image.naturalWidth > 0);
    };
    image.addEventListener('load', settle);
    image.addEventListener('error', settle);
    void settle();
    return () => {
      disposed = true;
      image.removeEventListener('load', settle);
      image.removeEventListener('error', settle);
    };
  }, [active, fallback, src]);

  const noScript = `<picture class="block size-full"><source type="image/webp" srcset="${escape(sourceSet ?? '')}" sizes="${escape(sizes)}"><img src="${escape(src)}" width="600" height="400" alt="${escape(alt)}" loading="lazy" decoding="async" draggable="false" class="${imageClass}"></picture>`;

  return (
    <>
      <picture data-deferred-picture={active ? undefined : ''} className="block size-full">
        <source type="image/webp" srcSet={active && !fallback ? sourceSet : undefined} data-srcset={sourceSet} sizes={sizes} />
        <img
          ref={imageRef}
          src={active ? src : placeholder}
          data-src={src}
          width="600"
          height="400"
          alt={alt}
          loading={active ? 'eager' : 'lazy'}
          fetchPriority={front ? 'auto' : 'low'}
          decoding="async"
          draggable={false}
          className={imageClass}
        />
      </picture>
      <noscript dangerouslySetInnerHTML={{ __html: noScript }} />
    </>
  );
}
