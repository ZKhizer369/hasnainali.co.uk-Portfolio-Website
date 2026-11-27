type DeckElement = Pick<HTMLElement, 'isConnected' | 'getBoundingClientRect'>;
type QueueEnvironment = {
  capacity: () => number;
  viewportHeight: () => number;
  defer: (callback: () => void) => void;
  setTimer: (callback: () => void, delay: number) => number;
  clearTimer: (timer: number) => void;
  onIdle?: () => void;
};
type DeckRequest = {
  element: DeckElement;
  activate: () => void;
  active: boolean;
  released: boolean;
  timer?: number;
};

// A small resource queue, separate from carousel motion. Reserve bandwidth for
// one mobile deck (two on wide layouts), retaining every activated image.
export function createImageDeckQueue(environment: QueueEnvironment) {
  const requests = new Set<DeckRequest>();
  let scheduled = false;

  const schedule = () => {
    if (scheduled || requests.size === 0) return;
    scheduled = true;
    environment.defer(flush);
  };

  const release = (request: DeckRequest) => {
    if (request.released) return;
    request.released = true;
    if (request.timer !== undefined) environment.clearTimer(request.timer);
    requests.delete(request);
    if (requests.size === 0) environment.onIdle?.();
    else schedule();
  };

  const flush = () => {
    scheduled = false;
    for (const request of requests) {
      if (!request.element.isConnected) release(request);
    }
    let available = Math.max(0, environment.capacity() - [...requests].filter((request) => request.active).length);
    if (available === 0) return;

    const height = environment.viewportHeight();
    const pending = [...requests].filter((request) => !request.active).map((request) => {
      const rect = request.element.getBoundingClientRect();
      const visible = Math.max(0, Math.min(height, rect.bottom) - Math.max(0, rect.top));
      const distance = rect.top > height ? rect.top - height : rect.bottom < 0 ? -rect.bottom : 0;
      return { request, visible, distance };
    }).sort((a, b) => b.visible - a.visible || a.distance - b.distance);

    for (const { request } of pending) {
      if (available-- <= 0) break;
      request.active = true;
      // A stalled response must not starve other decks. This only frees the
      // queue slot; it never claims an image decoded or unloads its request.
      request.timer = environment.setTimer(() => release(request), 30_000);
      request.activate();
    }
  };

  return {
    enqueue(element: DeckElement, activate: () => void) {
      const request: DeckRequest = { element, activate, active: false, released: false };
      requests.add(request);
      schedule();
      return () => release(request);
    },
    refresh: schedule,
  };
}

let browserQueue: ReturnType<typeof createImageDeckQueue> | undefined;
let listening = false;
const refreshBrowserQueue = () => browserQueue?.refresh();

export function enqueueImageDeck(element: HTMLElement, activate: () => void) {
  browserQueue ??= createImageDeckQueue({
    capacity: () => window.matchMedia('(min-width: 48rem)').matches ? 2 : 1,
    viewportHeight: () => window.innerHeight,
    defer: (callback) => queueMicrotask(callback),
    setTimer: (callback, delay) => window.setTimeout(callback, delay),
    clearTimer: (timer) => window.clearTimeout(timer),
    onIdle: () => {
      window.removeEventListener('resize', refreshBrowserQueue);
      listening = false;
    },
  });
  if (!listening) {
    window.addEventListener('resize', refreshBrowserQueue, { passive: true });
    listening = true;
  }
  return browserQueue.enqueue(element, activate);

}
