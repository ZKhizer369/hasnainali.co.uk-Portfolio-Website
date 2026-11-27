import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { captureScrollPosition, initialScrollPosition, restoreScrollPosition, trackScrollPosition } from './scrollPosition';

const EnhancementContext = createContext(false);

export function useEnhancement() {
  return useContext(EnhancementContext);
}

export function EnhancementProvider({ children }: { children: ReactNode }) {
  const [enhanced, setEnhanced] = useState(false);
  const [layoutVersion, setLayoutVersion] = useState(0);
  const position = useRef<ReturnType<typeof captureScrollPosition> | null>(null);
  const failedPosition = useRef<ReturnType<typeof captureScrollPosition> | null>(null);

  useEffect(() => {
    const boot = window.__SITE_BOOT__;
    if (boot?.state === 'failed') return;

    // During boot the document changes from static to measured geometry. Keep
    // native raw-pixel restoration from racing the semantic restore; return
    // ownership to the browser as soon as this one initialization finishes.
    const nativeRestoration = history.scrollRestoration;
    if (boot?.state === 'waiting') history.scrollRestoration = 'manual';
    const restoreNative = () => { history.scrollRestoration = nativeRestoration; };
    const stopTracking = trackScrollPosition(() => boot?.state === 'complete' && boot.layoutReady);

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => {
      if (boot?.state === 'failed') return;
      position.current = captureScrollPosition();
      if (boot) boot.layoutReady = false;
      setLayoutVersion((version) => version + 1);
    };
    const fail = () => {
      // This is terminal for this document, including a late-loading bundle.
      failedPosition.current = captureScrollPosition();
      setEnhanced(false);
    };
    const frame = window.requestAnimationFrame(() => {
      if (boot?.state === 'failed') return;
      position.current = initialScrollPosition();
      setEnhanced(true);
    });

    motionQuery.addEventListener('change', updateMotion);
    document.addEventListener('site:boot-failed', fail);
    document.addEventListener('site:boot-failed', restoreNative);
    document.addEventListener('site:splash-finished', restoreNative);
    return () => {
      window.cancelAnimationFrame(frame);
      motionQuery.removeEventListener('change', updateMotion);
      document.removeEventListener('site:boot-failed', fail);
      document.removeEventListener('site:boot-failed', restoreNative);
      document.removeEventListener('site:splash-finished', restoreNative);
      restoreNative();
      stopTracking();
    };
  }, []);

  useLayoutEffect(() => {
    if (!enhanced) {
      if (failedPosition.current) {
        restoreScrollPosition(failedPosition.current);
        failedPosition.current = null;
      }
      return;
    }
    const boot = window.__SITE_BOOT__;
    if (boot?.state === 'failed') return;
    const restore = () => {
      if (position.current && boot?.state !== 'failed') restoreScrollPosition(position.current);
    };
    restore();
    if (boot) {
      boot.restoreLayout = restore;
      boot.layoutReady = true;
    }
    document.dispatchEvent(new Event('site:layout-ready'));
  }, [enhanced, layoutVersion]);

  return <EnhancementContext.Provider value={enhanced}>{children}</EnhancementContext.Provider>;
}
