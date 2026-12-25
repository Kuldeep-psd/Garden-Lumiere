import assert from 'node:assert/strict';
import { createElement as h, useState } from 'react';
import Reconciler from 'react-reconciler';
import { createServer } from 'vite';

// A small DOM facade for real React component/effect tests; layout and pointer
// hit-testing remain part of the browser review.
let documentMock;
class Element {
  constructor(type, props = {}) {
    this.type = type; this.props = props; this.parentElement = null;
    this.children = Object.assign([], { item(index) { return this[index] ?? null; } });
    this.inert = Boolean(props.inert);
  }
  get isConnected() { return this === documentMock.body || Boolean(this.parentElement?.isConnected); }
  get tabIndex() { return this.props.tabIndex ?? (['button', 'input', 'select', 'textarea'].includes(this.type) || this.type === 'a' && this.props.href ? 0 : -1); }
  get isContentEditable() { return this.props.contentEditable === false ? false : Boolean(this.props.contentEditable || this.parentElement?.isContentEditable); }
  get dataset() { return { filmId: this.props['data-film-id'] }; }
  focus() {
    const previous = documentMock.activeElement;
    if (previous === this) return;
    for (let node = previous; node; node = node.parentElement) node.props?.onBlurCapture?.({ target: previous, currentTarget: node, relatedTarget: this });
    documentMock.activeElement = this;
    for (let node = this; node; node = node.parentElement) node.props?.onFocusCapture?.({ target: this, currentTarget: node, relatedTarget: previous });
    for (const listener of [...documentListeners].filter(item => item.type === 'focusin')) listener.callback({ target: this, relatedTarget: previous });
  }
  scrollIntoView(options) { this.lastScroll = options; }
  getClientRects() { return this.props.hidden ? [] : [{}]; }
  contains(other) { return this === other || this.children.some(child => child.contains?.(other)); }
  matches(selector) {
    if (selector === '[inert]') return this.inert;
    if (selector === '[aria-modal="true"]') return String(this.props['aria-modal']) === 'true';
    if (selector === '[data-film-id]') return this.props['data-film-id'] !== undefined;
    if (selector === '[data-garden-index-toggle]') return this.props['data-garden-index-toggle'] !== undefined;
    return ['input', 'textarea', 'select'].includes(this.type) || this.isContentEditable || ['textbox', 'slider', 'spinbutton', 'combobox', 'listbox', 'menu', 'tablist'].includes(this.props.role);
  }
  closest(selector) { return this.matches(selector) ? this : this.parentElement?.closest(selector) ?? null; }
  querySelectorAll() { return walk(this).filter(node => node !== this && node instanceof Element && !node.props.disabled && (node.tabIndex >= 0 || node.props.tabIndex !== undefined)); }
}
const walk = node => [node, ...(node.children ?? []).flatMap(walk)];
const remove = (parent, child, moving = false) => {
  if (!moving && child.contains?.(documentMock.activeElement)) documentMock.activeElement = documentMock.body;
  const index = parent.children.indexOf(child); if (index >= 0) parent.children.splice(index, 1); child.parentElement = null;
};
const append = (parent, child) => { if (child.parentElement) remove(child.parentElement, child, true); parent.children.push(child); child.parentElement = parent; };
const insert = (parent, child, before) => { if (child.parentElement) remove(child.parentElement, child, true); parent.children.splice(parent.children.indexOf(before), 0, child); child.parentElement = parent; };
const reconciler = Reconciler({
  now: Date.now, getRootHostContext: () => null, getChildHostContext: () => null, getPublicInstance: instance => instance,
  prepareForCommit: () => null, resetAfterCommit() {}, createInstance: (type, props) => new Element(type, props),
  appendInitialChild: append, finalizeInitialChildren: () => false, prepareUpdate: () => true, shouldSetTextContent: () => false,
  createTextInstance: text => ({ text, parentElement: null }), scheduleTimeout: setTimeout, cancelTimeout: clearTimeout, noTimeout: -1,
  isPrimaryRenderer: true, supportsMutation: true, supportsPersistence: false, supportsHydration: false,
  appendChild: append, appendChildToContainer: append, insertBefore: insert, insertInContainerBefore: insert,
  removeChild: remove, removeChildFromContainer: remove,
  commitUpdate(instance, payload, type, oldProps, props) { if (props.inert !== oldProps.inert) instance.inert = Boolean(props.inert); instance.props = props; },
  commitTextUpdate(instance, oldText, text) { instance.text = text; }, resetTextContent(instance) { instance.children.length = 0; },
  clearContainer(container) { for (const child of [...container.children]) remove(container, child); }, detachDeletedInstance() {},
});
const saved = { window: globalThis.window, document: globalThis.document, HTMLElement: globalThis.HTMLElement, Node: globalThis.Node };
const documentListeners = [];
documentMock = {
  body: new Element('body'), activeElement: null,
  querySelector: selector => walk(documentMock.body).find(node => node instanceof Element && node.matches(selector)) ?? null,
  addEventListener(type, callback) { documentListeners.push({ type, callback }); },
  removeEventListener(type, callback) { const index = documentListeners.findIndex(item => item.type === type && item.callback === callback); if (index >= 0) documentListeners.splice(index, 1); },
};
documentMock.activeElement = documentMock.body;
const listeners = [];
let reducedMotion = false;
globalThis.HTMLElement = Element;
globalThis.Node = Element;
globalThis.document = documentMock;
globalThis.window = {
  innerWidth: 1280,
  matchMedia: () => ({ matches: reducedMotion }),
  addEventListener(type, callback, capture = false) { listeners.push({ type, callback, capture }); },
  removeEventListener(type, callback, capture = false) { const index = listeners.findIndex(item => item.type === type && item.callback === callback && item.capture === capture); if (index >= 0) listeners.splice(index, 1); },
};
const root = reconciler.createContainer(documentMock.body, 0, null, false, null, '', error => { throw error; }, null);
const act = callback => { reconciler.flushSync(callback); reconciler.flushPassiveEffects(); };
const render = element => act(() => reconciler.updateContainer(element, root, null, null));
const find = predicate => walk(documentMock.body).find(predicate);
const text = node => node?.text ?? (node?.children ?? []).map(text).join('');
const button = label => find(node => node.type === 'button' && node.props['aria-label'] === label);
const click = node => act(() => node.props.onClick());
const key = (value, options = {}) => {
  const event = { key: value, target: documentMock.activeElement, defaultPrevented: false, stopped: false, preventDefault() { this.defaultPrevented = true; }, stopImmediatePropagation() { this.stopped = true; }, ...options };
  act(() => { for (const listener of [...listeners].filter(item => item.type === 'keydown').sort((a, b) => Number(b.capture) - Number(a.capture))) { if (event.stopped) break; listener.callback(event); } });
  return event;
};
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { ControlsPanel } = await server.ssrLoadModule('/src/components/ui/ControlsPanel.tsx');
  const { InfoOverlay } = await server.ssrLoadModule('/src/components/ui/InfoOverlay.tsx');
  const archive = ['first', 'middle', 'last'].map((id, index) => ({ id, title: id, year: 2000 + index, primaryGenre: 'Drama', personalRating: 7, personalImpact: 6 }));
  let films = archive, selected, choose, refresh, soundEnabled, soundToggles = 0, clearCount = 0, selections = 0;
  function Harness() {
    const [film, setFilm] = useState(null);
    const [open, setOpen] = useState(false);
    const [sound, setSound] = useState(true);
    const [, rerender] = useState(0);
    selected = film; choose = setFilm; soundEnabled = sound; refresh = () => rerender(value => value + 1);
    return h('main', null,
      h('input', { id: 'text-input' }),
      h('div', { contentEditable: true }, h('span', { id: 'editor-child' }, 'Editable text')),
      h('div', { role: 'slider', id: 'custom-slider' }),
      h('section', { inert: true, id: 'already-inert' }),
      h(ControlsPanel, { films, selectedFilm: film, soundEnabled: sound, async onToggleSound() { soundToggles++; setSound(value => !value); }, onSelectFilm(next) { selections++; setFilm(next); }, onClearFilm() { clearCount++; setFilm(null); }, onOpenInfo: () => setOpen(true) }),
      h(InfoOverlay, { open, onClose: () => setOpen(false) }),
    );
  }
  render(h(Harness));
  assert.equal(find(node => node.props?.className === 'movie-list'), undefined, 'Garden begins with the index collapsed');
  assert.equal(button('Expand movie browser').props['aria-expanded'], false);
  const soundButtons = () => walk(documentMock.body).filter(node => node.type === 'button' && /mute|sound|audio/i.test(node.props['aria-label'] ?? ''));
  const assertHeaderSound = enabled => {
    assert.equal(soundButtons().length, 1, 'Garden has exactly one sound control');
    const sound = soundButtons()[0];
    assert.equal(sound.props['aria-label'], enabled ? 'Mute ambient sound' : 'Play ambient sound');
    assert.equal(sound.props['aria-pressed'], enabled);
    assert.equal(sound.parentElement.props.className, 'browser-header-actions');
    const headerButtons = sound.parentElement.children.filter(node => node.type === 'button');
    assert.equal(headerButtons[headerButtons.indexOf(sound) + 1], button('Open garden information'), 'Sound is immediately before Info in the garden header');
    assert.equal(sound.isConnected, true);
    return sound;
  };
  click(assertHeaderSound(true));
  assert.equal(soundEnabled, false); assert.equal(soundToggles, 1);
  assertHeaderSound(false);
  click(button('Expand movie browser'));
  click(assertHeaderSound(false));
  assert.equal(soundEnabled, true); assert.equal(soundToggles, 2);
  assertHeaderSound(true);
  const filmRows = () => walk(documentMock.body).filter(node => node.props?.['data-film-id']);
  const tabStop = () => filmRows().filter(node => node.tabIndex === 0);
  assert.deepEqual(tabStop().map(node => node.props['data-film-id']), ['first'], 'Only the first unselected film enters the Tab order');
  const list = find(node => node.props?.className === 'movie-list');
  assert.ok(find(node => node.props?.id === list.props['aria-describedby']), 'The list has a discoverable keyboard instruction');
  tabStop()[0].focus();
  key('ArrowDown');
  assert.equal(selected.id, 'middle', 'Down from the first unselected focused row advances to the second film');
  assert.equal(documentMock.activeElement.props['data-film-id'], 'middle');
  assert.deepEqual(tabStop().map(node => node.props['data-film-id']), ['middle']);
  key('ArrowUp'); assert.equal(selected.id, 'first');
  key('ArrowUp'); assert.equal(selected.id, 'last', 'Up wraps from the focused first row');
  assert.equal(key('Tab').defaultPrevented, false, 'Tab leaves the single-stop list normally');
  const beforeOutsideArrow = selections;
  assert.equal(key('ArrowDown', { target: documentMock.body }).defaultPrevented, false);
  assert.equal(key('ArrowUp', { target: button('Focus next film') }).defaultPrevented, false);
  assert.equal(selections, beforeOutsideArrow, 'Vertical arrows only navigate inside the list');
  click(button('Collapse movie browser'));
  assertHeaderSound(true);
  assert.equal(documentMock.activeElement, button('Expand movie browser'), 'Collapsing a focused list returns focus to its disclosure');
  click(button('Expand movie browser'));
  act(() => choose(null));
  click(button('Focus next film')); assert.equal(selected.id, 'first', 'First Next selects index zero');
  click(button('Focus previous film')); assert.equal(selected.id, 'last', 'Previous wraps from the first film');
  click(button('Focus next film')); assert.equal(selected.id, 'first', 'Next wraps from the last film');
  act(() => choose(null)); click(button('Focus previous film')); assert.equal(selected.id, 'last', 'First Previous starts at the end');
  act(() => choose(archive[0]));
  find(node => node.props?.['data-film-id'] === 'first').focus();
  key('ArrowRight');
  assert.equal(selected.id, 'middle');
  assert.equal(documentMock.activeElement.props['data-film-id'], 'middle', 'Arrow selection moves focused index row with it');
  reducedMotion = true;
  key('ArrowRight');
  assert.equal(documentMock.activeElement.lastScroll.behavior, 'auto');
  reducedMotion = false;
  const selectionCount = selections;
  for (const id of ['text-input', 'editor-child', 'custom-slider']) {
    const target = find(node => node.props?.id === id);
    assert.equal(key('ArrowLeft', { target }).defaultPrevented, false);
  }
  key('ArrowRight', { target: documentMock.body, ctrlKey: true });
  key('ArrowRight', { target: documentMock.body, defaultPrevented: true });
  assert.equal(selections, selectionCount, 'Editing, custom widgets, modifiers and consumed keys are untouched');
  const originalRandom = Math.random;
  try {
    Math.random = () => 0;
    act(() => choose(archive[0]));
    click(find(node => node.props?.className === 'random-button'));
    assert.equal(selected.id, 'middle', 'Discover excludes selection without a retry loop');
  } finally { Math.random = originalRandom; }
  find(node => node.props?.['data-film-id'] === 'middle').focus();
  films = [archive[0], archive[2]]; act(refresh);
  assert.equal(documentMock.activeElement, button('Collapse movie browser'), 'Removing the focused film recovers focus on the index toggle');
  assert.deepEqual(tabStop().map(node => node.props['data-film-id']), ['first'], 'A removed selection falls back to the first Tab stop');
  films = [];
  act(refresh);
  const beforeEmpty = selections;
  for (const label of ['Focus previous film', 'Focus next film']) { assert.equal(button(label).props.disabled, true); click(button(label)); }
  const random = find(node => node.props?.className === 'random-button');
  assert.equal(random.props.disabled, true); click(random);
  assert.equal(key('ArrowRight', { target: documentMock.body }).defaultPrevented, false);
  assert.equal(selections, beforeEmpty, 'Empty navigation never passes undefined to the caller');
  films = [archive[0]]; act(refresh); click(find(node => node.props?.className === 'random-button'));
  assert.equal(selected.id, 'first', 'A one-film archive is safe');
  films = archive; act(refresh); window.innerWidth = 390;
  act(() => { for (const listener of [...listeners].filter(item => item.type === 'resize')) listener.callback(); });
  assert.ok(button('Expand movie browser'), 'Resizing into mobile with a selection collapses the index');
  click(button('Expand movie browser'));
  assert.equal(clearCount, 1); assert.equal(selected, null);
  assert.ok(find(node => node.props?.className === 'movie-list'), 'Expanding dismisses mobile details before revealing the index');
  click(find(node => node.props?.['data-film-id'] === 'last'));
  assert.equal(selected.id, 'last'); assert.ok(button('Expand movie browser'));
  assertHeaderSound(true);
  console.log('PASS: collapsed-first index, one garden-header sound toggle before Info in both index states, roving Tab stop, focused-row arrows, first/wrap/empty/random navigation, editable exclusions, removed/collapsed focus recovery and mobile panel handoff.');

  const opener = button('Open garden information');
  opener.focus(); click(opener);
  const close = button('Close garden information');
  assert.equal(documentMock.activeElement, close, 'About receives initial focus');
  const layer = find(node => node.props?.className === 'modal-layer');
  const main = layer.parentElement;
  assert.ok(main.children.filter(node => node !== layer).every(node => node.inert), 'Background is inert while the modal is open');
  const labLink = find(node => node.type === 'a' && node.props.href === '#/lab');
  key('Tab', { shiftKey: true }); assert.equal(documentMock.activeElement, labLink, 'Shift+Tab wraps to the final modal control');
  key('Tab'); assert.equal(documentMock.activeElement, close, 'Tab wraps to the first modal control');
  labLink.focus(); act(refresh);
  assert.equal(documentMock.activeElement, labLink, 'An unrelated parent render does not reset modal focus');
  const beforeModalArrow = selections;
  key('ArrowRight'); assert.equal(selections, beforeModalArrow, 'The index stays still behind About');
  act(() => layer.props.onPointerDown({ target: close, currentTarget: layer, button: 0 }));
  assert.ok(button('Close garden information'), 'Pressing modal content is not a backdrop dismissal');
  act(() => layer.props.onPointerDown({ target: layer, currentTarget: layer, button: 2 }));
  assert.ok(button('Close garden information'), 'Secondary-clicking the backdrop does not dismiss');
  let escapedBehindModal = 0;
  const behind = event => { if (event.key === 'Escape') escapedBehindModal++; };
  window.addEventListener('keydown', behind);
  const escape = key('Escape');
  assert.equal(escape.defaultPrevented, true); assert.equal(escapedBehindModal, 0);
  assert.equal(button('Close garden information'), undefined);
  assert.equal(documentMock.activeElement, opener, 'Escape returns focus to the opener');
  assert.equal(find(node => node.props?.id === 'already-inert').inert, true, 'Preexisting inert state is preserved');
  assert.equal(find(node => node.type === 'aside').inert, false, 'Ordinary background controls become active again');
  window.removeEventListener('keydown', behind);
  click(opener);
  const reopened = find(node => node.props?.className === 'modal-layer');
  act(() => reopened.props.onPointerDown({ target: reopened, currentTarget: reopened, button: 0 }));
  assert.equal(button('Close garden information'), undefined); assert.equal(documentMock.activeElement, opener);
  render(null);
  assert.equal(listeners.length, 0, 'All global listeners clean up');
  console.log('PASS: About focus/trap/return, stable rerenders, inert restoration, Escape priority and backdrop targeting.');

  const { FilmPanel } = await server.ssrLoadModule('/src/components/ui/FilmPanel.tsx');
  const { films: realFilms } = await server.ssrLoadModule('/src/data/films.ts');
  function DetailHarness() {
    const [film, setFilm] = useState(null);
    choose = setFilm;
    return h('main', null,
      h(ControlsPanel, { films: realFilms.slice(0, 3), selectedFilm: film, soundEnabled: false, onToggleSound() {}, onSelectFilm: setFilm, onClearFilm: () => setFilm(null), onOpenInfo() {} }),
      h(FilmPanel, { film, onClose: () => setFilm(null) }),
    );
  }
  window.innerWidth = 1280;
  render(h(DetailHarness));
  click(button('Expand movie browser'));
  const desktopRow = filmRows()[0];
  desktopRow.focus(); click(desktopRow);
  assert.equal(documentMock.activeElement, desktopRow, 'Desktop details preserve the connected index opener');
  const panel = find(node => node.props?.className === 'film-panel');
  assert.equal(panel.props['aria-live'], undefined, 'The entire detail panel is not a live region');
  const detailClose = button('Close film details');
  detailClose.focus(); click(detailClose);
  assert.equal(documentMock.activeElement, desktopRow, 'Closing details returns focus to a connected desktop opener');
  window.innerWidth = 390;
  const mobileRow = filmRows()[1];
  mobileRow.focus(); click(mobileRow);
  const heading = find(node => node.type === 'h2' && node.props.tabIndex === -1);
  assert.equal(mobileRow.isConnected, false, 'Selecting a mobile film removes the focused index row');
  assert.equal(documentMock.activeElement, heading, 'Mobile details receive focus when the index opener disappears');
  const mobileClose = button('Close film details');
  mobileClose.focus(); click(mobileClose);
  assert.equal(documentMock.activeElement, button('Expand movie browser'), 'Closing mobile details returns focus to the index toggle');
  render(null);
  assert.equal(listeners.length, 0);
  assert.equal(documentListeners.length, 0, 'Detail focus listeners clean up');
  console.log('PASS: detail panel keeps desktop focus, restores its opener, receives lost mobile row focus and returns to the index toggle.');
} finally {
  render(null);
  for (const [key, value] of Object.entries(saved)) { if (value === undefined) delete globalThis[key]; else globalThis[key] = value; }
  await server.close();
}
