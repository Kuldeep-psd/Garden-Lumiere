import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Reconciler from 'react-reconciler';
import { createServer } from 'vite';

// Exercise actual component state without installing a DOM shim or starting WebGL.
let focused;
const observers = new Set();
const remove = (parent, child) => { const i = parent.children.indexOf(child); if (i >= 0) parent.children.splice(i, 1); };
const append = (parent, child) => { remove(parent, child); parent.children.push(child); };
const reconciler = Reconciler({
  now: Date.now, getRootHostContext: () => null, getChildHostContext: () => null, getPublicInstance: instance => instance,
  prepareForCommit: () => null, resetAfterCommit() { for (const observer of [...observers]) observer.callback(); },
  createInstance: (type, props) => ({ type, props, children: [], focus() { focused = this; }, matches(selector) { return selector.split(', ').includes(type); } }),
  appendInitialChild: append, finalizeInitialChildren: () => false, prepareUpdate: () => true, shouldSetTextContent: () => false,
  createTextInstance: text => ({ text }), scheduleTimeout: setTimeout, cancelTimeout: clearTimeout, noTimeout: -1,
  isPrimaryRenderer: true, supportsMutation: true, supportsPersistence: false, supportsHydration: false,
  appendChild: append, appendChildToContainer: append,
  insertBefore(parent, child, before) { remove(parent, child); parent.children.splice(parent.children.indexOf(before), 0, child); },
  insertInContainerBefore(parent, child, before) { remove(parent, child); parent.children.splice(parent.children.indexOf(before), 0, child); },
  removeChild: remove, removeChildFromContainer: remove,
  commitUpdate(instance, payload, type, oldProps, props) { instance.props = props; },
  commitTextUpdate(instance, oldText, text) { instance.text = text; },
  resetTextContent(instance) { instance.children = []; }, clearContainer(container) { container.children = []; },
  hideInstance(instance) { instance.hidden = true; }, unhideInstance(instance) { instance.hidden = false; },
  hideTextInstance(instance) { instance.hidden = true; }, unhideTextInstance(instance) { instance.hidden = false; }, detachDeletedInstance() {},
});
const container = { children: [] };
const root = reconciler.createContainer(container, 0, null, false, null, '', error => { throw error; }, null);
const render = element => { reconciler.flushSync(() => reconciler.updateContainer(element, root, null, null)); reconciler.flushPassiveEffects(); };
const visit = (node, predicate) => [...(predicate(node) ? [node] : []), ...(node.children ?? []).flatMap(child => visit(child, predicate))];
const all = predicate => visit(container, predicate);
const find = predicate => all(predicate)[0];
const text = node => node?.text ?? (node?.children ?? []).map(text).join('');
const change = callback => { reconciler.flushSync(callback); reconciler.flushPassiveEffects(); };
const globals = Object.fromEntries(['window', 'document', 'MutationObserver'].map(key => [key, globalThis[key]]));
const listeners = new Map(), timers = new Map();
let nextTimer = 0, reducedMotion = false, availableWebGL = false;
const windowMock = {
  innerWidth: 1200, location: { hash: '#/garden' },
  ResizeObserver: class { observe() {} disconnect() {} },
  matchMedia: () => ({ matches: reducedMotion, addEventListener() {}, removeEventListener() {} }),
  setTimeout(callback, delay) { const id = ++nextTimer; timers.set(id, { callback, delay }); return id; },
  clearTimeout(id) { timers.delete(id); },
  requestAnimationFrame: callback => setTimeout(() => callback(performance.now()), 0), cancelAnimationFrame: clearTimeout,
  history: { replaceState(state, title, hash) { windowMock.location.hash = hash; } },
  addEventListener(type, callback) { const set = listeners.get(type) ?? new Set(); set.add(callback); listeners.set(type, set); },
  removeEventListener(type, callback) { listeners.get(type)?.delete(callback); },
};
const documentMock = {
  body: { style: {} }, hidden: false, visibilityState: 'visible', title: '',
  createElement: () => ({ getContext: () => availableWebGL ? { getExtension: () => ({ loseContext() {} }) } : null }),
  querySelector: selector => selector === 'main h1' ? find(node => node.type === 'h1') : null,
  getElementById: id => id === 'root' ? container : find(node => node.props?.id === id),
  addEventListener() {}, removeEventListener() {},
};
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  // Import while browser globals are absent, as in the other Vite SSR checks.
  const { films } = await server.ssrLoadModule('/src/data/films.ts');
  const { FallbackArchive } = await server.ssrLoadModule('/src/components/ui/FallbackArchive.tsx');
  const { EntrySequence } = await server.ssrLoadModule('/src/components/ui/EntrySequence.tsx');
  const { App } = await server.ssrLoadModule('/src/App.tsx');
  globalThis.window = windowMock; globalThis.document = documentMock;
  globalThis.MutationObserver = class {
    constructor(callback) { this.callback = callback; }
    observe() { observers.add(this); }
    disconnect() { observers.delete(this); }
  };

  const archiveBefore = JSON.stringify(films);
  render(h(FallbackArchive, { films }));
  const links = () => all(node => node.type === 'a');
  assert.equal(links().length, 100);
  assert.deepEqual(links().map(link => link.props.href), films.map(film => `#/lab?film=${encodeURIComponent(film.id)}`));
  assert.equal(all(node => node.type === 'th' && node.props.scope === 'col').length, 6);
  assert.equal(all(node => node.type === 'th' && node.props.scope === 'row').length, 100);
  assert.ok(find(node => node.props?.role === 'region' && node.props.tabIndex === 0));
  assert.match(text(find(node => node.type === 'caption')), /open.*Lab/);
  const search = () => find(node => node.type === 'input' && node.props.type === 'search');
  assert.ok(find(node => node.type === 'label' && node.props.htmlFor === search().props.id));
  assert.equal(search().props['aria-controls'], find(node => node.type === 'table').props.id);
  const query = value => change(() => search().props.onChange({ target: { value } }));
  query('   THE WAILING   ');
  assert.deepEqual(links().map(text), ['The Wailing']);
  change(() => find(node => node.type === 'button' && text(node) === 'Clear search').props.onClick());
  assert.equal(links().length, 100); assert.equal(focused, search(), 'Clearing search returns keyboard focus to the input');
  assert.equal(JSON.stringify(films), archiveBefore);

  const fixture = { ...films[0], id: 'memoire /?&', title: 'Mémoire & <fire>', year: 2025, director: ['Zoë Jones'], primaryGenre: 'Drama', secondaryGenres: ['Mystery'], country: ['France'], personalImpact: undefined };
  render(h(FallbackArchive, { films: [fixture] }));
  for (const value of ['memoire', 'ZOE', '2025', 'mystery', 'France']) { query(value); assert.equal(links().length, 1, `Search failed for ${value}`); }
  assert.equal(links()[0].props.href, '#/lab?film=memoire%20%2F%3F%26');
  assert.match(text(container), /Not supplied/); assert.match(text(container), /\d\.\d \/ 10/);
  query('absent film');
  assert.equal(links().length, 0); assert.match(text(container), /No films match/);
  assert.match(text(find(node => node.props?.role === 'status')), /0 of 1 films/);
  render(h(FallbackArchive, { films: [] }));
  assert.match(text(container), /No films are available/);
  render(null);
  console.log('PASS: fallback has 100 correct Lab links, semantic columns, searchable accented metadata, empty states, score units and focus restoration.');

  for (const reduced of [false, true]) {
    reducedMotion = reduced;
    let began = 0, completed = 0;
    render(h(EntrySequence, { onBegin: () => began++, onComplete: () => completed++ }));
    assert.equal(links().length, 0, 'Welcome must have no competing links');
    assert.equal(all(node => node.type === 'button').length, 1);
    let enter = find(node => node.type === 'button');
    assert.match(text(enter), /Enter the garden/);
    change(() => enter.props.onClick());
    enter = find(node => node.type === 'button');
    assert.equal(enter.props.disabled, true); assert.match(text(enter), /Entering/);
    change(() => enter.props.onClick()); assert.equal(began, 1, 'Repeated activation must not begin twice');
    const completion = [...timers.values()].find(timer => timer.delay === (reduced ? 0 : 1450));
    assert.ok(completion, 'Entry timing must respect reduced motion');
    completion.callback(); assert.equal(completed, 1);
    render(null); assert.equal(timers.size, 0, 'Unmount clears pending entry timers');
  }
  console.log('PASS: welcome has one Enter action, duplicate activation is blocked, reduced motion completes without delay and timers clean up.');

  availableWebGL = true; reducedMotion = false; windowMock.location.hash = '#/garden';
  const welcome = renderToStaticMarkup(h(App));
  assert.equal((welcome.match(/<button\b/g) ?? []).length, 1, 'Actual App welcome must expose only Enter');
  assert.doesNotMatch(welcome, /aria-label="Main navigation"|navigation-sound|entry-lab-link/);
  availableWebGL = false;
  render(h(App));
  assert.ok(find(node => node.type === 'main' && node.props.className === 'fallback-archive'));
  const assertNoSoundControl = page => {
    assert.equal(all(node => node.props?.className === 'navigation-sound').length, 0, `${page} has no shared-navigation sound control`);
    assert.equal(all(node => node.type === 'button' && /mute|sound|audio/i.test(node.props['aria-label'] ?? '')).length, 0, `${page} exposes no sound button`);
  };
  const assertDestination = (page, label, href) => {
    const navigations = all(node => node.type === 'nav' && node.props['aria-label'] === 'Main navigation');
    assert.equal(navigations.length, 1, `${page} has one main navigation`);
    const navigation = navigations[0];
    const destinations = visit(navigation, node => node.type === 'a');
    assert.equal(destinations.length, 1, `${page} has exactly one destination link`);
    assert.equal(text(destinations[0]).trim(), label);
    assert.equal(destinations[0].props.href, href);
    assert.equal(visit(navigation, node => node.props?.['aria-current'] !== undefined).length, 0, 'Destination navigation has no active-page tab');
    assert.equal(visit(navigation, node => node.type === 'button').length, 0, 'Shared navigation contains no button controls');
    assertNoSoundControl(page);
  };
  assertNoSoundControl('Fallback archive');
  assertDestination('Garden fallback', 'How it works · Flower lab', '#/lab');
  const navigate = hash => change(() => { windowMock.location.hash = hash; for (const callback of listeners.get('hashchange') ?? []) callback(); });
  navigate('#/lab?film=mother');
  for (let attempt = 0; attempt < 80 && !find(node => node.type === 'h1' && /From film to flower/.test(text(node))); attempt++) {
    await new Promise(resolve => setTimeout(resolve, 25)); change(() => {});
  }
  assert.ok(find(node => node.type === 'h1' && /From film to flower/.test(text(node))), 'Fallback deep link opens the actual Lab');
  assert.ok(find(node => node.type === 'select' && node.props.value === 'mother'), 'Deep link selects its film');
  assert.ok(find(node => node.type === 'button' && /Browse film archive/.test(text(node))));
  assertDestination('Flower Lab', 'Back to garden', '#/garden');
  navigate('#/lab/studies?film=mother');
  for (let attempt = 0; attempt < 80 && !find(node => node.type === 'h1' && /The flowers, evolved/.test(text(node))); attempt++) {
    await new Promise(resolve => setTimeout(resolve, 25)); change(() => {});
  }
  assert.ok(find(node => node.type === 'h1' && /The flowers, evolved/.test(text(node))), 'Studies route renders before checking its controls');
  assertDestination('Flower Studies', 'Back to garden', '#/garden');
  navigate('#/garden');
  assert.ok(find(node => node.props?.className === 'fallback-archive'));
  assert.equal(find(node => node.props?.className?.includes('entry-sequence')), undefined);
  assertDestination('Returned garden fallback', 'How it works · Flower lab', '#/lab');
  navigate('#/lab?film=mother');
  change(() => find(node => node.type === 'button' && /Browse film archive/.test(text(node))).props.onClick());
  navigate('#/garden');
  assertDestination('Garden fallback with a selected film', 'How it works · Flower lab', '#/lab?film=mother');
  render(null);
  assert.equal(listeners.get('hashchange')?.size ?? 0, 0);
  assert.equal(observers.size, 0);
  console.log('PASS: actual App hides welcome navigation, offers one labeled destination link per route, preserves selected-film Lab links, has no navigation/Lab/Studies/fallback sound button and cleans up route observers.');
} finally {
  render(null);
  for (const [key, value] of Object.entries(globals)) { if (value === undefined) delete globalThis[key]; else globalThis[key] = value; }
  await server.close();
}
