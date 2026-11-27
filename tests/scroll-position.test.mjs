import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';

const moduleUrl = (source) => `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`;
let source = await readFile('src/scrollPosition.ts', 'utf8');
for (const path of ['timeline', 'chapters']) {
  const dependency = await readFile(`src/components/journey/${path}.ts`, 'utf8');
  source = source.replace(`'./components/journey/${path}'`, JSON.stringify(moduleUrl(dependency)));
}
const { initialScrollPosition, restoreScrollPosition, saveScrollPosition, trackScrollPosition } = await import(moduleUrl(source));
const timeline = await import(moduleUrl(await readFile('src/components/journey/timeline.ts', 'utf8')));
const { chapters } = await import(moduleUrl(await readFile('src/components/journey/chapters.ts', 'utf8')));
const journeyTop = 3081;
const journeyHeight = 900 * (1 + chapters.length * timeline.CHAPTER_TRAVEL + timeline.FINAL_RUNWAY);
const checkpointY = journeyTop + (journeyHeight - 900) * 0.61;

function fixture(state = null, navigation = 'navigate') {
  const timers = new Map();
  let nextTimer = 0;
  const window = new EventTarget();
  Object.assign(window, {
    scrollY: checkpointY,
    scrollX: 0,
    innerHeight: 900,
    setTimeout(callback) { const id = ++nextTimer; timers.set(id, callback); return id; },
    clearTimeout(id) { timers.delete(id); },
    scrollTo({ top, left }) { this.scrollY = top; this.scrollX = left; },
  });
  const journey = {
    id: 'journey',
    pinned: true,
    getBoundingClientRect() {
      const height = this.pinned ? journeyHeight : 1820;
      return { top: journeyTop - window.scrollY, bottom: journeyTop + height - window.scrollY, height };
    },
    querySelector() { return this.pinned ? {} : null; },
    querySelectorAll() {
      return chapters.map((_, index) => ({ getBoundingClientRect: () => ({
        top: journeyTop + index * 350 - window.scrollY,
        bottom: journeyTop + (index + 1) * 350 - window.scrollY,
      }) }));
    },
  };
  const about = { id: 'about', getBoundingClientRect: () => ({ top: 10000 - window.scrollY }) };
  const document = new EventTarget();
  document.querySelectorAll = () => [journey];
  document.getElementById = (id) => ({ journey, about })[id];
  const history = { state, replaceState(next) { this.state = next; } };
  Object.assign(globalThis, { window, document, history, location: { hash: '' } });
  Object.defineProperty(globalThis, 'performance', {
    configurable: true,
    value: { getEntriesByType: () => [{ type: navigation }] },
  });
  return {
    window, document, history, journey,
    flush() { const callbacks = [...timers.values()]; timers.clear(); callbacks.forEach((callback) => callback()); },
  };
}

test('settled scrolling persists the actual Journey checkpoint before pagehide', () => {
  const page = fixture({ existing: { route: 'preserved' } });
  let ready = false;
  const stop = trackScrollPosition(() => ready);
  page.window.dispatchEvent(new Event('scroll'));
  page.flush();
  assert.equal(page.history.state.__portfolioScroll, undefined, 'boot scroll must not overwrite the incoming checkpoint');
  ready = true;
  page.window.dispatchEvent(new Event('scroll'));
  page.flush();
  const saved = structuredClone(page.history.state);
  assert.deepEqual(saved.existing, { route: 'preserved' });
  assert.equal(saved.__portfolioScroll.kind, 'journey');
  assert.ok(Math.abs(saved.__portfolioScroll.progress - 0.61) < 1e-12);
  stop();

  const reload = fixture(saved, 'reload');
  reload.journey.pinned = false;
  reload.window.scrollY = 0;
  const position = initialScrollPosition();
  assert.deepEqual(position, saved.__portfolioScroll);
  reload.journey.pinned = true;
  restoreScrollPosition(position);
  assert.equal(reload.window.scrollY, checkpointY, 'restore the saved chapter, not a section selected from raw static pixels');
  restoreScrollPosition(position);
  assert.equal(reload.window.scrollY, checkpointY, 'readiness restoration must not add the layout delta a second time');
});

test('final navigation save reads the current position and cleanup stops tracking', () => {
  const page = fixture();
  const stop = trackScrollPosition(() => true);
  page.window.scrollY = checkpointY + 100;
  page.window.dispatchEvent(new Event('beforeunload'));
  assert.equal(page.history.state.__portfolioScroll.progress, (checkpointY + 100 - journeyTop) / (journeyHeight - 900));
  const saved = structuredClone(page.history.state);
  stop();
  page.window.scrollY = checkpointY + 200;
  page.window.dispatchEvent(new Event('scrollend'));
  page.window.dispatchEvent(new Event('scroll'));
  page.flush();
  assert.deepEqual(page.history.state, saved);
});

test('static fallback and pinned layout share each of the five chapter centers', () => {
  for (let index = 0; index < chapters.length; index++) {
    const page = fixture();
    page.journey.pinned = false;
    page.window.scrollY = journeyTop + index * 350;
    saveScrollPosition();
    const position = page.history.state.__portfolioScroll;
    if (index === 0) continue; // The section top intentionally retains its native section checkpoint.
    assert.equal(position.progress, timeline.chapterCenter(index, chapters.length));
    page.journey.pinned = true;
    restoreScrollPosition(position);
    assert.ok(Math.abs(page.window.scrollY - (journeyTop + timeline.chapterCenter(index, chapters.length) * (journeyHeight - 900))) < 1e-9);
    page.journey.pinned = false;
    restoreScrollPosition(position);
    assert.equal(page.window.scrollY, journeyTop + index * 350);
  }
});

test('history checkpoints preserve other state and fresh hashes take their own target', () => {
  for (const state of ['opaque-state', 17, ['existing']]) {
    const page = fixture(state);
    saveScrollPosition();
    assert.equal(page.history.state, state);
  }
  const saved = { __portfolioScroll: { kind: 'journey', progress: 0.61, x: 0 }, other: 42 };
  fixture(saved, 'back_forward');
  assert.deepEqual(initialScrollPosition(), saved.__portfolioScroll);
  fixture(saved, 'navigate');
  location.hash = '#about';
  assert.deepEqual(initialScrollPosition(), { kind: 'section', id: 'about', offset: 0, x: 0 });
});
