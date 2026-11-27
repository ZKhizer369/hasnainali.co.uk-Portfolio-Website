import { useEffect, useState, type RefObject } from 'react';

// Keep server/first-hydration markup deterministic. Once an element approaches
// the viewport, retain its initialized resources across later scrolls.
export function useNearViewport<T extends Element>(target: RefObject<T | null>, margin = 1000) {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = target.current;
    if (near || !element) return;
    const activate = () => setNear(true);
    if (typeof IntersectionObserver === 'undefined') {
      activate();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      activate();
      observer.disconnect();
    }, { rootMargin: `${margin}px 0px` });
    observer.observe(element);
    return () => observer.disconnect();
  }, [target, margin, near]);

  return near;
}
