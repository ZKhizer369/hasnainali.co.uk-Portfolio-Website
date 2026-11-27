import { chapterCenter, visibleChapter } from './components/journey/timeline';
import { chapters } from './components/journey/chapters';

type ScrollPosition =
  | { kind: 'section'; id: string; offset: number; x: number }
  | { kind: 'journey'; progress: number; x: number };

const historyKey = '__portfolioScroll';
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function captureScrollPosition(): ScrollPosition {
  const y = window.scrollY;
  const sections = [...document.querySelectorAll<HTMLElement>('main section[id]')];
  const section = sections.find((element) => {
    const bounds = element.getBoundingClientRect();
    return bounds.top <= 1 && bounds.bottom > 1;
  }) ?? sections.filter((element) => element.getBoundingClientRect().top <= 1).at(-1);

  if (!section) return { kind: 'section', id: 'top', offset: y, x: window.scrollX };
  const bounds = section.getBoundingClientRect();

  if (section.id === 'journey' && bounds.top < -1) {
    if (section.querySelector('.journey-stage')) {
      return {
        kind: 'journey',
        progress: clamp(-bounds.top / Math.max(1, bounds.height - window.innerHeight)),
        x: window.scrollX,
      };
    }

    const items = [...section.querySelectorAll<HTMLElement>('.journey-static-list > li')];
    const index = Math.max(0, items.findIndex((item) => item.getBoundingClientRect().bottom > window.innerHeight / 3));
    return {
      kind: 'journey',
      progress: chapterCenter(index, chapters.length),
      x: window.scrollX,
    };
  }

  return { kind: 'section', id: section.id, offset: -bounds.top, x: window.scrollX };
}

export function restoreScrollPosition(position: ScrollPosition) {
  let top: number;
  if (position.kind === 'journey') {
    const journey = document.getElementById('journey');
    if (!journey) return;
    const bounds = journey.getBoundingClientRect();
    if (journey.querySelector('.journey-stage')) {
      top = window.scrollY + bounds.top + position.progress * Math.max(0, bounds.height - window.innerHeight);
    } else {
      const index = Math.max(0, visibleChapter(position.progress, chapters.length));
      const item = journey.querySelectorAll<HTMLElement>('.journey-static-list > li')[index];
      top = window.scrollY + (item?.getBoundingClientRect().top ?? bounds.top);
    }
  } else {
    const target = document.getElementById(position.id);
    if (!target) return;
    top = window.scrollY + target.getBoundingClientRect().top + position.offset;
  }
  window.scrollTo({ left: position.x, top, behavior: 'instant' });
  // Motion's native-scroll subscriptions must observe the corrected geometry.
  window.dispatchEvent(new Event('scroll'));
}

export function initialScrollPosition(): ScrollPosition {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  const saved = history.state && typeof history.state === 'object' ? history.state[historyKey] : undefined;
  if ((navigation?.type === 'reload' || navigation?.type === 'back_forward') && validPosition(saved)) {
    return saved;
  }

  if (location.hash) {
    try {
      const id = decodeURIComponent(location.hash.slice(1));
      if (document.getElementById(id)) return { kind: 'section', id, offset: 0, x: 0 };
    } catch {
      // A malformed hash still leaves the native current position usable.
    }
  }
  return captureScrollPosition();
}

function validPosition(value: unknown): value is ScrollPosition {
  if (!value || typeof value !== 'object') return false;
  const position = value as Partial<ScrollPosition>;
  if (!Number.isFinite(position.x)) return false;
  return position.kind === 'journey'
    ? Number.isFinite(position.progress) && position.progress! >= 0 && position.progress! <= 1
    : position.kind === 'section' && typeof position.id === 'string' && Number.isFinite(position.offset);
}

export function saveScrollPosition() {
  // Never replace an application's primitive or array history state.
  const state = history.state;
  if (state !== null && (typeof state !== 'object' || Array.isArray(state))) return;
  try {
    history.replaceState({ ...state, [historyKey]: captureScrollPosition() }, '');
  } catch {
    // History availability is not a prerequisite for a readable page.
  }
}

export function trackScrollPosition(isReady: () => boolean) {
  let timer: number | undefined;
  const save = () => {
    window.clearTimeout(timer);
    timer = undefined;
    if (isReady()) saveScrollPosition();
  };
  const schedule = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(save, 120);
  };

  // Persist while the entry is active. A pagehide-only history write can be too
  // late for the browser's reload/back-forward snapshot.
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('scrollend', save);
  window.addEventListener('beforeunload', save);
  window.addEventListener('pagehide', save);
  document.addEventListener('site:splash-finished', save);
  return () => {
    window.clearTimeout(timer);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('scrollend', save);
    window.removeEventListener('beforeunload', save);
    window.removeEventListener('pagehide', save);
    document.removeEventListener('site:splash-finished', save);
  };
}
