const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ts = require('typescript');
const path = require('node:path');

function mount(file, supportsOgg = true) {
  const states = [], refs = [], effects = [], audio = [], frames = new Map();
  let now = 0, nextFrame = 0, stateIndex = 0, refIndex = 0, updates = 0;
  class FakeAudio {
    constructor(src) { this.src = src; this.volume = 1; this.paused = true; this.requests = []; this.listeners = new Map(); this.error = null; audio.push(this); }
    canPlayType(type) { return supportsOgg ? 'probably' : ''; }
    play() { this.paused = false; return new Promise((resolve, reject) => this.requests.push({ resolve, reject })); }
    pause() { this.paused = true; }
    load() { this.error = null; }
    removeAttribute(name) { if (name === 'src') this.src = ''; }
    addEventListener(name, fn) { this.listeners.set(name, fn); }
    removeEventListener(name) { this.listeners.delete(name); }
  }
  const react = {
    useState(initial) { const index = stateIndex++; states[index] = initial; return [states[index], value => { states[index] = value; updates++; }]; },
    useRef(initial) { const index = refIndex++; return refs[index] = { current: initial }; },
    useEffect(fn) { effects.push(fn()); },
  };
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const sandbox = { exports: {}, require: () => react, Audio: FakeAudio, performance: { now: () => now }, window: {
    requestAnimationFrame(fn) { frames.set(++nextFrame, fn); return nextFrame; },
    cancelAnimationFrame(id) { frames.delete(id); },
  }};
  vm.runInNewContext(code, sandbox);
  const api = sandbox.exports.useAmbientSound();
  return { api, states, audio, frames, get updates() { return updates; },
    advance(ms) { now += ms; const pending = [...frames.values()]; frames.clear(); pending.forEach(fn => fn(now)); },
    unmount() { effects.forEach(fn => fn?.()); },
  };
}

const flush = async () => { await Promise.resolve(); await Promise.resolve(); };
const proposed = path.resolve(__dirname, '../src/hooks/useAmbientSound.ts');

const cases = {
  async 'normal start fades in and mute fades out'(file) {
    const h = mount(file); const start = h.api.start(); h.audio[0].requests[0].resolve(); await start;
    h.advance(1800); assert.equal(h.states[0], true); assert.equal(h.audio[0].volume, .28);
    await h.api.toggle(); h.advance(700); assert.equal(h.states[0], false); assert.equal(h.audio[0].volume, 0); assert.equal(h.audio[0].paused, true);
  },
  async 'mute while play is pending cannot turn audio back on'(file) {
    const h = mount(file); const start = h.api.start(); const toggle = h.api.toggle();
    h.audio[0].requests.forEach(p => p.resolve()); await Promise.all([start, toggle]); h.advance(2000);
    assert.equal(h.states[0], false); assert.equal(h.audio[0].volume, 0); assert.equal(h.audio[0].paused, true);
  },
  async 'unmount invalidates pending play and prevents future updates'(file) {
    const h = mount(file); const start = h.api.start(); h.unmount(); const before = h.updates;
    h.audio[0].requests[0].resolve(); await start; h.advance(2000);
    assert.equal(h.updates, before); assert.equal(h.frames.size, 0); assert.equal(h.audio.length, 1); assert.equal(h.audio[0].paused, true);
  },
  async 'restart cancels a mute fade before awaiting play'(file) {
    const h = mount(file); const start = h.api.start(); h.audio[0].requests[0].resolve(); await start; h.advance(1800);
    await h.api.toggle(); h.advance(100); const restart = h.api.start(); h.advance(1000);
    assert.equal(h.audio[0].paused, false); h.audio[0].requests[1].resolve(); await restart; h.advance(1800); assert.equal(h.audio[0].volume, .28);
  },
  async 'stale rejection cannot disable a newer start'(file) {
    const h = mount(file); const first = h.api.start(); const mute = h.api.toggle(); const latest = h.api.start();
    h.audio[0].requests[0].reject(new Error('interrupted')); h.audio[0].requests.slice(1).forEach(p => p.resolve());
    await Promise.all([first, mute, latest]); h.advance(1800); assert.equal(h.states[0], true); assert.equal(h.audio[0].volume, .28);
  },
  async 'failed playback is visible and retry succeeds'(file) {
    const h = mount(file); const first = h.api.start(); h.audio[0].requests[0].reject(new Error('blocked')); await first;
    assert.equal(h.states[0], false); assert.match(h.states[1], /could not start/); const retry = h.api.start(); h.audio[0].requests[1].resolve(); await retry;
    assert.equal(h.states[0], true); assert.equal(h.states[1], null);
  },
  async 'media errors mute and report a recoverable error'(file) {
    const h = mount(file); const start = h.api.start(); h.audio[0].requests[0].resolve(); await start; h.advance(1800);
    h.audio[0].listeners.get('error')(); assert.equal(h.states[0], false); assert.equal(h.audio[0].volume, 0); assert.equal(h.audio[0].paused, true); assert.match(h.states[1], /could not load/);
  },
  async 'unsupported Vorbis chooses the MP3 fallback'(file) {
    const h = mount(file, false); const start = h.api.start(); assert.equal(h.audio[0].src, '/audio/garden-breeze.mp3'); h.audio[0].requests[0].resolve(); await start;
  },
};

(async () => {
  for (const [name, run] of Object.entries(cases)) { await run(proposed); console.log(`PASS: ${name}`); }
  console.log(`${Object.keys(cases).length} audio checks passed.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
