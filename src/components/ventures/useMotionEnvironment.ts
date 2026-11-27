import { useEffect, useState } from 'react';

export function useMotionEnvironment() {
  // The server and first hydration render share this exact snapshot.
  const [mobile, setMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 39.999rem)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMobile = () => setMobile(query.matches);
    const updateReducedMotion = () => setReducedMotion(motionQuery.matches);
    const updateVisibility = () => setDocumentVisible(!document.hidden);
    updateMobile();
    updateReducedMotion();
    updateVisibility();
    setReady(true);
    query.addEventListener('change', updateMobile);
    motionQuery.addEventListener('change', updateReducedMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      query.removeEventListener('change', updateMobile);
      motionQuery.removeEventListener('change', updateReducedMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  return { mobile, reducedMotion, documentVisible, ready };
}
