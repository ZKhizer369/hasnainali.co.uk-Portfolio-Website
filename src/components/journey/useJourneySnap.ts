import { useEffect, type RefObject } from 'react';
import { chapterCenter, nextChapter } from './timeline';
import { createGestureLatch } from './gesture';

const DURATION = 1100;
const interactive = 'a,button,input,textarea,select,summary,[contenteditable]:not([contenteditable="false"]),[role="slider"],[role="button"],[role="textbox"]';

export function useJourneySnap(wrapperRef: RefObject<HTMLElement | null>, count: number, enabled: boolean) {
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || !enabled) return;
    const desktopQuery = window.matchMedia('(min-width: 48rem)');
    const wheel = createGestureLatch();
    let frame = 0;
    let destination = 0;
    let animationDirection = 0;
    let heldKey: string | null = null;
    let touch: { x: number; y: number; owned: boolean; released: boolean } | null = null;

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      wheel.clear();
      heldKey = null;
      touch = null;
    };
    const geometry = () => {
      if (!desktopQuery.matches) return null;
      const boot = window.__SITE_BOOT__;
      if (boot && (boot.state !== 'complete' || !boot.layoutReady)) return null;
      const bounds = wrapper.getBoundingClientRect();
      const travel = bounds.height - innerHeight;
      if (bounds.top > 1 || bounds.bottom < innerHeight - 1 || travel <= 0) return null;
      return { top: scrollY + bounds.top, travel, progress: Math.max(0, Math.min(1, -bounds.top / travel)) };
    };
    const ignored = (target: EventTarget | null) =>
      target instanceof Element && !!target.closest(interactive);
    const advance = (direction: number) => {
      const bounds = geometry();
      if (!bounds) return false;
      const progress = frame && direction === animationDirection
        ? chapterCenter(destination, count)
        : bounds.progress;
      const index = nextChapter(progress, direction, count);
      if (index === null) {
        cancelAnimationFrame(frame);
        frame = 0;
        return false;
      }
      cancelAnimationFrame(frame);
      destination = index;
      animationDirection = direction;
      const from = scrollY;
      const to = bounds.top + chapterCenter(index, count) * bounds.travel;
      const start = performance.now();
      let ownedScrollY = from;
      const tick = (now: number) => {
        // Read back each instant write so browser rounding/clamping is ours;
        // any later position change belongs to navigation, restoration or input.
        if (scrollY !== ownedScrollY) {
          stop();
          return;
        }
        const elapsed = Math.min(1, (now - start) / DURATION);
        // Slides already ease their entry/exit. Keep this curve mild and
        // symmetric so their visible travel occupies most of the transition.
        const eased = 0.75 * elapsed + 0.25 * elapsed * elapsed * (3 - 2 * elapsed);
        window.scrollTo({ top: from + (to - from) * eased, behavior: 'instant' });
        ownedScrollY = scrollY;
        frame = elapsed < 1 ? requestAnimationFrame(tick) : 0;
      };
      frame = requestAnimationFrame(tick);
      return true;
    };
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || ignored(event.target) || !geometry() || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const direction = Math.sign(event.deltaY);
      const now = performance.now();
      if (wheel.continues(direction, now, frame !== 0) || advance(direction)) {
        event.preventDefault();
        wheel.record(direction, now);
      } else {
        stop();
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (['Home', 'End', 'Tab', 'Escape'].includes(event.key)) {
        stop();
        return;
      }
      if (event.ctrlKey || event.altKey || event.metaKey || ignored(event.target) || !geometry()) return;
      const forward = ['ArrowDown', 'PageDown'].includes(event.key) || (event.key === ' ' && !event.shiftKey);
      const backward = ['ArrowUp', 'PageUp'].includes(event.key) || (event.key === ' ' && event.shiftKey);
      const direction = forward ? 1 : backward ? -1 : 0;
      if (!direction) return;
      if (heldKey === event.code || (!event.repeat && advance(direction))) {
        heldKey = event.code;
        event.preventDefault();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (heldKey === event.code) heldKey = null;
    };
    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || ignored(event.target) || !geometry()) {
        stop();
        return;
      }
      touch = { x: event.touches[0].clientX, y: event.touches[0].clientY, owned: false, released: false };
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!touch || touch.released) return;
      if (event.touches.length !== 1) {
        stop();
        return;
      }
      if (touch.owned) {
        event.preventDefault();
        return;
      }
      const dx = event.touches[0].clientX - touch.x;
      const dy = touch.y - event.touches[0].clientY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 12) return;
      if (Math.abs(dy) <= Math.abs(dx) || !advance(Math.sign(dy))) {
        touch.released = true;
        return;
      }
      touch.owned = true;
      event.preventDefault();
    };
    const onTouchEnd = () => { touch = null; };
    const onVisibility = () => { if (document.hidden) stop(); };

    const removeInputs = () => {
      wrapper.removeEventListener('wheel', onWheel);
      wrapper.removeEventListener('touchstart', onTouchStart);
      wrapper.removeEventListener('touchmove', onTouchMove);
      wrapper.removeEventListener('touchend', onTouchEnd);
      wrapper.removeEventListener('touchcancel', stop);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
    const syncInputs = () => {
      stop();
      removeInputs();
      if (!desktopQuery.matches) return;
      wrapper.addEventListener('wheel', onWheel, { passive: false });
      wrapper.addEventListener('touchstart', onTouchStart, { passive: true });
      wrapper.addEventListener('touchmove', onTouchMove, { passive: false });
      wrapper.addEventListener('touchend', onTouchEnd);
      wrapper.addEventListener('touchcancel', stop);
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
    };
    syncInputs();
    desktopQuery.addEventListener('change', syncInputs);
    const cancelEvents = ['blur', 'pagehide', 'hashchange', 'popstate', 'resize', 'pointerdown'] as const;
    for (const event of cancelEvents) window.addEventListener(event, stop);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      removeInputs();
      desktopQuery.removeEventListener('change', syncInputs);
      for (const event of cancelEvents) window.removeEventListener(event, stop);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [wrapperRef, count, enabled]);
}
