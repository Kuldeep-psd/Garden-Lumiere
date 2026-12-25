import assert from 'node:assert/strict';
import { createElement as h, lazy, Suspense } from 'react';
import Reconciler from 'react-reconciler';
import { createServer } from 'vite';

// Use the React reconciler already required by react-three-fiber: these checks
// exercise client error-boundary behavior without a browser or a GPU.
const remove = (parent, child) => {
  const index = parent.children.indexOf(child);
  if (index !== -1) parent.children.splice(index, 1);
};
const append = (parent, child) => { remove(parent, child); parent.children.push(child); };
const insert = (parent, child, before) => {
  remove(parent, child);
  parent.children.splice(parent.children.indexOf(before), 0, child);
};
const reconciler = Reconciler({
  now: Date.now,
  getRootHostContext: () => null,
  getChildHostContext: () => null,
  getPublicInstance: instance => instance,
  prepareForCommit: () => null,
  resetAfterCommit() {},
  createInstance: (type, props) => ({ type, props, children: [] }),
  appendInitialChild: append,
  finalizeInitialChildren: () => false,
  prepareUpdate: () => true,
  shouldSetTextContent: () => false,
  createTextInstance: text => ({ text }),
  scheduleTimeout: setTimeout,
  cancelTimeout: clearTimeout,
  noTimeout: -1,
  isPrimaryRenderer: true,
  supportsMutation: true,
  supportsPersistence: false,
  supportsHydration: false,
  appendChild: append,
  appendChildToContainer: append,
  insertBefore: insert,
  insertInContainerBefore: insert,
  removeChild: remove,
  removeChildFromContainer: remove,
  commitUpdate(instance, payload, type, oldProps, props) { instance.props = props; },
  commitTextUpdate(instance, oldText, text) { instance.text = text; },
  resetTextContent(instance) { instance.children = []; },
  clearContainer(container) { container.children = []; },
  hideInstance(instance) { instance.hidden = true; },
  unhideInstance(instance) { instance.hidden = false; },
  hideTextInstance(instance) { instance.hidden = true; },
  unhideTextInstance(instance) { instance.hidden = false; },
  detachDeletedInstance() {},
});
const container = { children: [] };
const root = reconciler.createContainer(container, 0, null, false, null, '', error => { throw error; }, null);
const render = element => reconciler.flushSync(() => reconciler.updateContainer(element, root, null, null));
const visit = (node, predicate) => [
  ...(predicate(node) ? [node] : []),
  ...(node.children ?? []).flatMap(child => visit(child, predicate)),
];
const find = predicate => visit(container, predicate)[0];
const text = node => node?.text ?? (node?.children ?? []).map(text).join('');
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
const originalWindow = globalThis.window;
const originalDocument = globalThis.document;
const originalConsoleError = console.error;
const caughtErrors = [];
const listeners = new Map();
let reloads = 0;
globalThis.window = {
  location: { hash: '#/lab', reload() { reloads++; } },
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  history: { replaceState(state, title, hash) { window.location.hash = hash; } },
  addEventListener(type, callback) {
    const callbacks = listeners.get(type) ?? new Set(); callbacks.add(callback); listeners.set(type, callbacks);
  },
  removeEventListener(type, callback) { listeners.get(type)?.delete(callback); },
};

try {
  const { PageBoundary } = await server.ssrLoadModule('/src/components/ui/PageBoundary.tsx');
  const { hasWebGL } = await server.ssrLoadModule('/src/lib/webgl.ts');

  // An available WebGL1 context must not pass the renderer's WebGL2 requirement.
  const requests = [];
  const probe = (contextFactory, createThrows = false) => {
    globalThis.document = { createElement(tag) {
      assert.equal(tag, 'canvas');
      if (createThrows) throw new Error('Canvas unavailable');
      return { getContext(kind) { requests.push(kind); return contextFactory(kind); } };
    } };
    requests.length = 0;
    return hasWebGL();
  };
  assert.equal(probe(kind => kind === 'webgl' ? {} : null), false);
  assert.deepEqual(requests, ['webgl2']);
  let releases = 0;
  const extensionRequests = [];
  assert.equal(probe(() => ({ getExtension(name) {
    extensionRequests.push(name);
    return { loseContext() { releases++; } };
  } })), true);
  assert.equal(releases, 1, 'Release the successful probe before creating the renderer');
  assert.deepEqual(extensionRequests, ['WEBGL_lose_context']);
  assert.deepEqual(requests, ['webgl2']);
  assert.equal(probe(() => ({ getExtension: () => null })), true, 'A missing optional release extension does not imply missing WebGL2');
  assert.equal(probe(() => { throw new Error('Context blocked'); }), false);
  assert.equal(probe(() => null, true), false);
  console.log('PASS: WebGL2 required; probe released; absent context, blocked canvas and optional extension handled.');

  // Keep expected React diagnostics out of passing test output, while retaining
  // them so the test verifies that React actually caught a child failure.
  console.error = (...args) => caughtErrors.push(args.map(String).join(' '));
  const shell = (page, child) => h('main', null,
    h('nav', { 'aria-label': 'Main navigation' }, h('a', { href: '#/garden' }, 'Garden')),
    page === 'garden' ? child : h(PageBoundary, { key: page }, child),
  );
  function BrokenPage() { throw new Error('Simulated page render failure'); }
  render(shell('lab', h('p', null, 'Lab ready')));
  assert.match(text(container), /Lab ready/);
  render(shell('lab', h(BrokenPage)));
  assert.equal(find(node => node.type === 'section' && node.props.role === 'alert')?.type, 'section');
  assert.match(text(container), /This page couldn’t open/);
  assert.ok(find(node => node.type === 'nav'), 'Main navigation survives a page exception');
  assert.ok(caughtErrors.some(message => message.includes('BrokenPage')), 'A real React child error reached the boundary');
  const reload = find(node => node.type === 'button' && text(node) === 'Reload page');
  assert.ok(reload);
  reload.props.onClick();
  assert.equal(reloads, 1);
  assert.ok(find(node => node.type === 'a' && node.props.href === '#/garden' && /Return/.test(text(node))));
  render(shell('garden', h('p', null, 'Garden ready')));
  assert.equal(find(node => node.props?.role === 'alert'), undefined);
  assert.match(text(container), /Garden ready/);
  render(shell('lab', h('p', null, 'Lab recovered')));
  assert.match(text(container), /Lab recovered/, 'Leaving and re-entering mounts a clean boundary');

  const FailedChunk = lazy(() => Promise.reject(new Error('Simulated chunk import failure')));
  render(shell('lab', h(Suspense, { fallback: h('p', { role: 'status' }, 'Opening lab') }, h(FailedChunk))));
  await new Promise(resolve => setTimeout(resolve, 0));
  reconciler.flushSync(() => {});
  assert.ok(find(node => node.props?.role === 'alert'), 'A rejected lazy chunk must use the same recoverable fallback');
  render(shell('studies', h('p', null, 'Studies ready')));
  assert.equal(find(node => node.props?.role === 'alert'), undefined);
  assert.match(text(container), /Studies ready/, 'A different page key clears the failed route state');
  console.error = originalConsoleError;
  console.log('PASS: rendered child and rejected lazy chunk recover through reload, garden navigation and a different route key.');

  // Render the actual studies page without WebGL, then operate its range control.
  const testWindow = globalThis.window;
  delete globalThis.window;
  delete globalThis.document;
  const { FlowerStudies } = await server.ssrLoadModule('/src/components/lab/FlowerStudies.tsx');
  globalThis.window = testWindow;
  globalThis.document = { visibilityState: 'visible', hidden: false, addEventListener() {}, removeEventListener() {} };
  window.location.hash = '#/lab/studies?film=kiki-s-delivery-service';
  render(h(FlowerStudies, { webglAvailable: false }));
  reconciler.flushPassiveEffects();
  const slider = label => find(node => node.type === 'input' && node.props['aria-label'] === label);
  for (const label of ['Personal rating', 'Runtime', 'Personal impact']) {
    const control = slider(label);
    assert.ok(control?.props.id, `${label}: stable input id`);
    assert.ok(find(node => node.type === 'label' && node.props.htmlFor === control.props.id), `${label}: explicit label target`);
    assert.ok(find(node => node.type === 'small' && node.props.id === control.props['aria-describedby']), `${label}: associated help text`);
    assert.equal(control.props.step, label === 'Runtime' ? 1 : .5);
    assert.match(control.props['aria-valuetext'], label === 'Runtime' ? /minutes$/ : /out of 10$/);
  }
  reconciler.flushSync(() => slider('Personal impact').props.onChange({ target: { value: '5.5' } }));
  assert.equal(slider('Personal impact').props.value, 5.5);
  assert.equal(slider('Personal impact').props['aria-valuetext'], '5.5 out of 10');
  const resetInputs = find(node => node.type === 'button' && /Reset inputs/.test(text(node)));
  assert.equal(resetInputs.props.disabled, false);
  window.location.hash = '#/lab/studies?film=mother';
  reconciler.flushSync(() => { for (const callback of listeners.get('hashchange') ?? []) callback(); });
  assert.ok(find(node => node.type === 'h2' && text(node) === 'Mother!'), 'Same-route hash changes load the requested film');
  assert.equal(find(node => node.type === 'button' && /Reset inputs/.test(text(node))).props.disabled, true, 'Navigation resets experiment edits');
  render(null);
  reconciler.flushPassiveEffects();
  assert.equal(listeners.get('hashchange')?.size ?? 0, 0, 'Unmount removes the navigation listener');
  console.log('PASS: actual study sliders have associated labels/help, spoken units and half steps; same-route navigation resets edits and cleans up.');
} finally {
  console.error = originalConsoleError;
  render(null);
  reconciler.flushPassiveEffects();
  if (originalWindow === undefined) delete globalThis.window; else globalThis.window = originalWindow;
  if (originalDocument === undefined) delete globalThis.document; else globalThis.document = originalDocument;
  await server.close();
}
