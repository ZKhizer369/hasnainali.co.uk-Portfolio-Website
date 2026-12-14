import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';

async function load(path) {
  const source = stripTypeScriptTypes(await readFile(path, 'utf8'));
  return import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
}
const { chapters } = await load('src/components/journey/chapters.ts');
const { CHAPTER_TRAVEL, FINAL_RUNWAY, chapterCenter, chapterPosition, visibleChapter, nextChapter } = await load('src/components/journey/timeline.ts');
const { createGestureLatch } = await load('src/components/journey/gesture.ts');
const count = chapters.length;
const moduleUrl = (source) => `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`;
let snapSource = await readFile('src/components/journey/useJourneySnap.ts', 'utf8');
snapSource = snapSource.replace("'react'", JSON.stringify(moduleUrl(
  'export function useEffect(effect) { globalThis.__journeyEffectCleanup = effect(); }',
)));
for (const dependency of ['timeline', 'gesture']) {
  snapSource = snapSource.replace(`'./${dependency}'`, JSON.stringify(moduleUrl(
    await readFile(`src/components/journey/${dependency}.ts`, 'utf8'),
  )));
}
const { useJourneySnap } = await import(moduleUrl(snapSource));

function snapFixture(width = 1280) {
  const names = ['window', 'document', 'Element', 'scrollY', 'innerHeight', 'performance',
    'requestAnimationFrame', 'cancelAnimationFrame', '__journeyEffectCleanup'];
  const original = new Map(names.map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]));
  const frames = new Map();
  const writes = [];
  let time = 0;
  let frameId = 0;
  const window = new EventTarget();
  const desktopQuery = new EventTarget();
  desktopQuery.matches = width >= 768;
  window.matchMedia = (query) => {
    assert.equal(query, '(min-width: 48rem)');
    return desktopQuery;
  };
  const document = new EventTarget();
  const wrapper = new EventTarget();
  wrapper.getBoundingClientRect = () => ({
    top: 1000 - globalThis.scrollY,
    bottom: 4402 - globalThis.scrollY,
    height: 3402,
  });
  window.scrollTo = ({ top }) => {
    // Native scroll positions need not exactly equal the requested float.
    globalThis.scrollY = Math.round(top);
    writes.push(globalThis.scrollY);
    window.dispatchEvent(new Event('scroll'));
  };
  const values = {
    window, document, Element: class {}, scrollY: 1216, innerHeight: 900,
    performance: { now: () => time },
    requestAnimationFrame(callback) { const id = ++frameId; frames.set(id, callback); return id; },
    cancelAnimationFrame(id) { frames.delete(id); },
  };
  for (const [name, value] of Object.entries(values)) {
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  }
  useJourneySnap({ current: wrapper }, count, true);
  return {
    frames, writes,
    wheel(expectedPrevented = true, deltaY = 90) {
      const event = new Event('wheel', { cancelable: true });
      Object.assign(event, { deltaY, deltaX: 0, ctrlKey: false });
      wrapper.dispatchEvent(event);
      assert.equal(event.defaultPrevented, expectedPrevented);
    },
    key(expectedPrevented = true) {
      const event = new Event('keydown', { cancelable: true });
      Object.assign(event, { key: 'ArrowDown', code: 'ArrowDown', repeat: false });
      window.dispatchEvent(event);
      assert.equal(event.defaultPrevented, expectedPrevented);
    },
    touch(expectedPrevented = true) {
      const start = new Event('touchstart');
      Object.assign(start, { touches: [{ clientX: 100, clientY: 200 }] });
      wrapper.dispatchEvent(start);
      const move = new Event('touchmove', { cancelable: true });
      Object.assign(move, { touches: [{ clientX: 100, clientY: 100 }] });
      wrapper.dispatchEvent(move);
      assert.equal(move.defaultPrevented, expectedPrevented);
      wrapper.dispatchEvent(new Event('touchend'));
    },
    resize(nextWidth) {
      const nextMatches = nextWidth >= 768;
      const changed = desktopQuery.matches !== nextMatches;
      desktopQuery.matches = nextMatches;
      window.dispatchEvent(new Event('resize'));
      if (changed) desktopQuery.dispatchEvent(new Event('change'));
    },
    tick(milliseconds = 16) {
      time += milliseconds;
      const callbacks = [...frames.values()];
      frames.clear();
      callbacks.forEach((callback) => callback(time));
    },
    externalScroll(top) {
      globalThis.scrollY = top;
      window.dispatchEvent(new Event('scroll'));
    },
    cleanup() {
      globalThis.__journeyEffectCleanup();
      for (const [name, descriptor] of original) {
        if (descriptor) Object.defineProperty(globalThis, name, descriptor);
        else delete globalThis[name];
      }
    },
  };
}

test('the shortened timeline centers every current chapter and advances exactly one', () => {
  assert.equal(count, 5);
  const height = 1 + count * CHAPTER_TRAVEL + FINAL_RUNWAY;
  assert.ok(height >= 3.5 && height <= 4.05);
  assert.equal(nextChapter(0, 1, count), 0);
  for (let index = 0; index < count; index++) {
    const center = chapterCenter(index, count);
    assert.equal(chapterPosition(center, index, count, 1000), 0);
    assert.equal(visibleChapter(center, count), index);
    assert.equal(nextChapter(center, 1, count), index === count - 1 ? null : index + 1);
    assert.equal(nextChapter(center, -1, count), index === 0 ? null : index - 1);
    // Browser pixel rounding must not produce another snap to the same year.
    assert.equal(nextChapter(center - 0.0001, 1, count), index === count - 1 ? null : index + 1);
  }
});

test('the final year remains centered and active throughout its runway and the sticky exit', () => {
  for (let progress = chapterCenter(count - 1, count); progress <= 1; progress += 0.001) {
    assert.equal(chapterPosition(progress, count - 1, count, 1000), 0);
    assert.equal(visibleChapter(progress, count), count - 1);
  }
  assert.equal(chapterPosition(1, count - 1, count, 1000), 0);
  assert.equal(visibleChapter(1, count), count - 1);
});

test('a momentum burst advances once until quiet and settled; reversal responds immediately', () => {
  const latch = createGestureLatch();
  assert.equal(latch.continues(1, 0, false), false);
  latch.record(1, 0);
  for (const time of [20, 100, 250, 500, 650, 750]) {
    assert.equal(latch.continues(1, time, time < 1100), true);
    latch.record(1, time);
  }
  assert.equal(latch.continues(1, 900, false), true);
  assert.equal(latch.continues(1, 1000, false), false);
  assert.equal(latch.continues(-1, 760, true), false);
  latch.record(-1, 760);
  assert.equal(latch.continues(-1, 780, true), true);
  latch.clear();
  assert.equal(latch.continues(-1, 790, false), false);
});

test('the snap keeps ownership of its own rounded writes and native scroll events', () => {
  const page = snapFixture();
  try {
    page.wheel();
    for (let frame = 0; frame < 80; frame++) page.tick();
    assert.equal(globalThis.scrollY, 1666);
    assert.ok(page.writes.length > 20, 'the animation must continue past its own scroll events');
    assert.equal(page.frames.size, 0);
  } finally {
    page.cleanup();
  }
});

test('balanced timing spreads visible chapter travel across at least half a second', () => {
  const page = snapFixture();
  try {
    page.wheel();
    let departure;
    let arrival;
    for (let time = 16; time <= 1200; time += 16) {
      page.tick();
      const progress = (globalThis.scrollY - 1000) / 2502;
      if (departure === undefined && chapterPosition(progress, 0, count, 1000) > 1) departure = time;
      if (arrival === undefined && Math.abs(chapterPosition(progress, 1, count, 1000)) < 1) arrival = time;
      if (time === 544) {
        const midpoint = 1216 + 450 / 2;
        assert.ok(Math.abs(globalThis.scrollY - midpoint) < 6, 'acceleration and deceleration must be balanced');
      }
      if (time === 896) assert.equal(page.frames.size, 1, 'the transition must not finish early');
    }
    assert.ok(arrival - departure >= 500, `visible travel was compressed to ${arrival - departure}ms`);
    assert.ok(arrival - departure <= 800, 'visible travel must remain responsive');
    assert.equal(globalThis.scrollY, 1666);
    assert.equal(page.frames.size, 0);
  } finally {
    page.cleanup();
  }
});

test('external scrolling during or outside a snap remains authoritative', () => {
  for (const restoredY of [0, 1390, 2000]) {
    const page = snapFixture();
    try {
      page.externalScroll(1216);
      assert.equal(page.frames.size, 0, 'ordinary scrolling must not schedule a snap');
      page.wheel();
      for (let frame = 0; frame < 6; frame++) page.tick();
      const writeCount = page.writes.length;
      page.externalScroll(restoredY);
      for (let frame = 0; frame < 40; frame++) page.tick();
      assert.equal(globalThis.scrollY, restoredY);
      assert.equal(page.writes.length, writeCount, 'a restored position must never be overwritten');
      assert.equal(page.frames.size, 0);
    } finally {
      page.cleanup();
    }
  }
});

test('mobile input remains native in both scroll directions without center writes', () => {
  for (const width of [390, 767]) {
    const page = snapFixture(width);
    try {
      page.wheel(false);
      page.key(false);
      page.touch(false);
      page.externalScroll(1300);
      page.tick(1200);
      assert.equal(globalThis.scrollY, 1300);
      page.wheel(false, -90);
      page.externalScroll(1240);
      page.tick(1200);
      assert.equal(globalThis.scrollY, 1240);
      assert.equal(page.writes.length, 0);
      assert.equal(page.frames.size, 0);
    } finally {
      page.cleanup();
    }
  }
});

test('crossing the md breakpoint cancels snapping and restores desktop input ownership', () => {
  const page = snapFixture(768);
  try {
    page.touch();
    page.tick(100);
    assert.ok(page.writes.length > 0);
    page.resize(767);
    const writeCount = page.writes.length;
    assert.equal(page.frames.size, 0);
    page.wheel(false);
    page.touch(false);
    page.key(false);
    page.tick(1200);
    assert.equal(page.writes.length, writeCount);
    page.resize(768);
    page.wheel();
    assert.equal(page.frames.size, 1);
  } finally {
    page.cleanup();
  }
});
