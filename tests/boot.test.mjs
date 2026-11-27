import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';

const html = await readFile('index.html', 'utf8');
const script = html.match(/<script id="site-boot">([\s\S]*?)<\/script>/)[1];

function startBoot(pictures = []) {
  const elements = new Map();
  for (const id of ['root', 'loading-splash', 'loading-splash-style']) {
    const attributes = new Map();
    elements.set(id, {
      attributes,
      setAttribute: (key, value) => attributes.set(key, value),
      removeAttribute: (key) => attributes.delete(key),
      remove: () => elements.delete(id),
    });
  }
  const document = new EventTarget();
  document.documentElement = {
    dataset: {},
    removeAttribute(name) { if (name === 'data-loading') delete this.dataset.loading; },
  };
  document.getElementById = (id) => elements.get(id);
  document.querySelectorAll = () => pictures;
  const timers = new Map();
  const window = new EventTarget();
  window.setTimeout = (callback, delay) => { timers.set(1, { callback, delay }); return 1; };
  window.clearTimeout = (id) => timers.delete(id);
  class HTMLScriptElement { type = 'module'; }
  vm.runInNewContext(script, { document, window, Event, HTMLScriptElement, performance: { now: () => 0 } });
  window.__SITE_BOOT__.lockRoot();
  return { document, window, elements, timers, HTMLScriptElement, boot: window.__SITE_BOOT__ };
}

function assertReadable({ document, elements }) {
  assert.equal(document.documentElement.dataset.loading, undefined);
  assert.equal(elements.get('root').attributes.has('inert'), false);
  assert.equal(elements.get('root').attributes.has('aria-busy'), false);
  assert.equal(elements.has('loading-splash'), false);
}

test('a missing bundle independently releases all locks at twelve seconds', () => {
  const state = startBoot();
  assert.equal(state.document.documentElement.dataset.loading, 'boot');
  assert.equal(state.elements.get('root').attributes.has('inert'), true);
  const [timer] = state.timers.values();
  assert.equal(timer.delay, 12000);
  timer.callback();
  assert.equal(state.boot.state, 'failed');
  assertReadable(state);
  state.boot.lockRoot();
  state.document.dispatchEvent(new Event('site:splash-finished'));
  assert.equal(state.boot.state, 'failed');
  assertReadable(state);
});

test('healthy completion releases once and a later fatal error is terminal', () => {
  const state = startBoot();
  state.document.dispatchEvent(new Event('site:splash-finished'));
  assert.equal(state.boot.state, 'complete');
  assert.equal(state.timers.size, 0);
  assertReadable(state);
  let failureEvents = 0;
  state.document.addEventListener('site:boot-failed', () => failureEvents++);
  state.boot.fail();
  state.boot.fail();
  assert.equal(state.boot.state, 'failed');
  assert.equal(failureEvents, 1);
  state.boot.lockRoot();
  assertReadable(state);
});

test('entry-module failure releases immediately without waiting for React', () => {
  const state = startBoot();
  const event = new Event('error');
  Object.defineProperty(event, 'target', { value: new state.HTMLScriptElement() });
  state.window.dispatchEvent(event);
  assert.equal(state.boot.state, 'failed');
  assertReadable(state);
});

test('terminal static recovery activates responsive sources before PNG fallbacks', () => {
  const order = [];
  const source = { dataset: { srcset: '/assets/slide.webp 900w' }, set srcset(value) { order.push(['source', value]); } };
  const image = { dataset: { src: '/assets/slide.png' }, set src(value) { order.push(['image', value]); }, loading: 'lazy' };
  const picture = {
    querySelectorAll(selector) { return selector.startsWith('source') ? [source] : [image]; },
    removeAttribute(name) { order.push(['remove', name]); },
  };
  const state = startBoot([picture]);
  assert.equal(state.boot.startedAt, 0);
  assert.equal(state.boot.revealDeadline, 10000);
  assert.equal(order.length, 0, 'healthy hydration owns deferred markup');
  state.boot.fail();
  assert.deepEqual(order.slice(0, 2), [['source', '/assets/slide.webp 900w'], ['image', '/assets/slide.png']]);
  assertReadable(state);
});
