import { animate } from 'motion';
import { useEffect } from 'react';
import { whenHeroReady } from '../imageDelivery';

let pendingUnmountRelease: number | undefined;

async function settleFonts() {
  await Promise.all([
    '400 16px Geist',
    '500 16px Geist',
    'italic 400 16px "Libre Baskerville"',
  ].map((font) => document.fonts.load(font).catch(() => undefined)));
}

function documentReady(signal: AbortSignal) {
  if (document.readyState !== 'loading' || signal.aborted) return Promise.resolve();

  return new Promise<void>((resolve) => {
    const finish = () => {
      document.removeEventListener('DOMContentLoaded', finish);
      signal.removeEventListener('abort', finish);
      resolve();
    };

    document.addEventListener('DOMContentLoaded', finish, { once: true });
    signal.addEventListener('abort', finish, { once: true });
  });
}

function layoutReady(signal: AbortSignal) {
  if (window.__SITE_BOOT__?.layoutReady || signal.aborted) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const finish = () => {
      document.removeEventListener('site:layout-ready', finish);
      signal.removeEventListener('abort', finish);
      resolve();
    };
    document.addEventListener('site:layout-ready', finish, { once: true });
    signal.addEventListener('abort', finish, { once: true });
  });
}

// Controls the existing HTML boot layer, so module loading never creates a second splash.
export function LoadingSplash() {
  useEffect(() => {
    window.clearTimeout(pendingUnmountRelease);
    const boot = window.__SITE_BOOT__;
    if (boot?.state !== 'waiting') return;
    const splash = document.getElementById('loading-splash');
    if (!splash) return;
    const counter = document.getElementById('loading-counter');

    const controller = new AbortController();
    const { signal } = controller;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let revealing = false;
    let finished = false;

    let settleFrame = 0;
    let counterFrame = 0;
    const animations: { stop: () => void }[] = [];
    let currentCount = 0;
    const countStarted = performance.now();

    const setCount = (value: number) => {
      currentCount = value;
      if (counter) counter.textContent = Math.floor(value).toString().padStart(3, '0');
    };

    const countWhileWaiting = (now: number) => {
      if (signal.aborted || revealing || motionQuery.matches) return;
      // Readiness is not measured download progress; reserve 100 for settlement.
      setCount(Math.min(99, 100 * (1 - Math.exp(-(now - countStarted) / 1_100))));
      if (currentCount < 99) counterFrame = window.requestAnimationFrame(countWhileWaiting);
    };

    const fail = () => {
      controller.abort();
      animations.forEach((animation) => animation.stop());
      window.clearTimeout(maximumWait);
      window.cancelAnimationFrame(settleFrame);
      window.cancelAnimationFrame(counterFrame);

    };

    const finish = () => {
      if (signal.aborted || finished) return;
      finished = true;
      window.clearTimeout(maximumWait);
      window.cancelAnimationFrame(counterFrame);

      animations.forEach((animation) => animation.stop());
      controller.abort();
      motionQuery.removeEventListener('change', updateMotion);
      document.removeEventListener('site:boot-failed', fail);
      document.dispatchEvent(new Event('site:splash-finished'));
    };

    const reveal = (reason: 'ready' | 'fallback') => {
      if (signal.aborted || revealing || boot.state !== 'waiting') return;
      if (!boot.layoutReady) {
        boot.fail();
        return;
      }
      boot.restoreLayout?.();
      revealing = true;
      window.clearTimeout(maximumWait);
      window.cancelAnimationFrame(counterFrame);
      document.documentElement.dataset.loading = 'revealing';
      splash.dataset.readiness = reason;

      if (motionQuery.matches) {
        setCount(100);
        finish();
        return;
      }

      // Count completion and the approved lift run together. Readable content
      // does not wait for a separate completion/hold phase after readiness.
      const completion = animate(currentCount, 100, {
        duration: 0.32,
        ease: [0.22, 1, 0.36, 1],
        onUpdate: setCount,
      });
      const lift = animate(splash, { y: '-100%' }, {
        duration: 1.6,
        ease: [0.22, 1, 0.36, 1],
      });
      animations.push(completion, lift);
      void lift.then(finish);
    };

    const updateMotion = () => {
      window.cancelAnimationFrame(counterFrame);
      if (motionQuery.matches && revealing) {
        setCount(100);
        finish();
      } else if (!motionQuery.matches && !revealing) {
        counterFrame = window.requestAnimationFrame(countWhileWaiting);
      }
    };

    motionQuery.addEventListener('change', updateMotion);
    document.addEventListener('site:boot-failed', fail, { once: true });
    document.documentElement.dataset.loading = 'waiting';
    // The head's 12s terminal timer and this reveal reserve share one origin.
    // A late module cannot start another full readiness timeout.
    const remaining = Math.max(0, boot.startedAt + boot.revealDeadline - performance.now());
    const maximumWait = window.setTimeout(() => reveal('fallback'), remaining);
    setCount(0);
    if (!motionQuery.matches) counterFrame = window.requestAnimationFrame(countWhileWaiting);

    // Begin readiness checks after the hero has rendered.
    const frame = window.requestAnimationFrame(() => {
      const readiness = [
        documentReady(signal),
        layoutReady(signal),
        whenHeroReady(),
        settleFonts(),
      ];

      void Promise.all(readiness).then(() => {
        // Font metrics and Journey's ResizeObserver settle before final restoration.
        settleFrame = window.requestAnimationFrame(() => {
          settleFrame = window.requestAnimationFrame(() => reveal('ready'));
        });
      }).catch(() => reveal('fallback'));
    });

    return () => {
      controller.abort();
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(settleFrame);
      window.cancelAnimationFrame(counterFrame);

      window.clearTimeout(maximumWait);
      motionQuery.removeEventListener('change', updateMotion);
      document.removeEventListener('site:boot-failed', fail);
      animations.forEach((animation) => animation.stop());
      // A remount cancels this release; a real unmount must still unlock the page.
      pendingUnmountRelease = window.setTimeout(() => {
        document.dispatchEvent(new Event('site:splash-finished'));
      }, 0);
    };
  }, []);

  return null;
}
