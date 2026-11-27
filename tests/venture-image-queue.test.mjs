import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';

const source = stripTypeScriptTypes(await readFile('src/ventureImageQueue.ts', 'utf8'));
const { createImageDeckQueue, enqueueImageDeck } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);

function setup() {
  const deferred = [];
  const timers = new Map();
  let capacity = 1;
  let nextTimer = 0;
  const queue = createImageDeckQueue({
    capacity: () => capacity,
    viewportHeight: () => 844,
    defer: (callback) => deferred.push(callback),
    setTimer: (callback, delay) => { timers.set(++nextTimer, { callback, delay }); return nextTimer; },
    clearTimer: (timer) => timers.delete(timer),
  });
  return {
    queue,
    timers,
    capacity: (value) => { capacity = value; queue.refresh(); },
    flush: () => { while (deferred.length) deferred.shift()(); },
  };
}

const element = (top, bottom) => ({ isConnected: true, getBoundingClientRect: () => ({ top, bottom }) });

test('one mobile deck is granted by visible area, with settlement releasing the next closest deck', () => {
  const state = setup();
  const granted = [];
  state.queue.enqueue(element(900, 1160), () => granted.push('near'));
  const releaseVisible = state.queue.enqueue(element(400, 660), () => granted.push('visible'));
  state.queue.enqueue(element(800, 1060), () => granted.push('edge'));
  state.flush();
  assert.deepEqual(granted, ['visible']);
  releaseVisible();
  state.flush();
  assert.deepEqual(granted, ['visible', 'edge']);
});

test('wide capacity and resizing never abort an active deck or grant past the available capacity', () => {
  const state = setup();
  const granted = [];
  const releaseFirst = state.queue.enqueue(element(100, 300), () => granted.push(1));
  const releaseSecond = state.queue.enqueue(element(400, 600), () => granted.push(2));
  state.queue.enqueue(element(900, 1100), () => granted.push(3));
  state.capacity(2);
  state.flush();
  assert.deepEqual(granted, [1, 2]);
  state.capacity(1);
  releaseFirst();
  state.flush();
  assert.deepEqual(granted, [1, 2]);
  releaseSecond();
  state.flush();
  assert.deepEqual(granted, [1, 2, 3]);
});

test('a stalled grant has a bounded release and late settlement cannot release another deck', () => {
  const state = setup();
  const granted = [];
  const releaseStalled = state.queue.enqueue(element(100, 300), () => granted.push('stalled'));
  state.queue.enqueue(element(400, 600), () => granted.push('next'));
  state.queue.enqueue(element(900, 1100), () => granted.push('last'));
  state.flush();
  const timer = [...state.timers.values()][0];
  assert.equal(timer.delay, 30_000);
  timer.callback();
  state.flush();
  assert.deepEqual(granted, ['stalled', 'next']);
  releaseStalled();
  state.flush();
  assert.deepEqual(granted, ['stalled', 'next']);
});

test('the browser adapter invokes native scheduling without a custom receiver and cleans its listener', () => {
  const originalWindow = globalThis.window;
  const originalMicrotask = globalThis.queueMicrotask;
  const microtasks = [];
  const listeners = new Set();
  globalThis.window = {
    innerHeight: 844,
    matchMedia: () => ({ matches: false }),
    setTimeout: () => 1,
    clearTimeout() {},
    addEventListener: (_name, callback) => listeners.add(callback),
    removeEventListener: (_name, callback) => listeners.delete(callback),
  };
  globalThis.queueMicrotask = function (callback) {
    assert.equal(this, undefined, 'native global functions must not receive the queue environment as this');
    microtasks.push(callback);
  };
  try {
    let activated = false;
    const release = enqueueImageDeck(element(100, 300), () => { activated = true; });
    microtasks.shift()();
    assert.equal(activated, true);
    assert.equal(listeners.size, 1);
    release();
    assert.equal(listeners.size, 0);
  } finally {
    globalThis.window = originalWindow;
    globalThis.queueMicrotask = originalMicrotask;
  }
});
