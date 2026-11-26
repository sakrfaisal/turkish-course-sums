import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const script = await readFile(new URL('../src/scripts/theme.js', import.meta.url), 'utf8');
const key = 'turkish-notebook.theme.v1';

function browser({ saved = null, dark = false, blocked = false } = {}) {
  const events = {};
  const radioEvents = {};
  const media = { matches: dark, addEventListener: (_, listener) => { events.media = listener; } };
  const root = { dataset: {} };
  const meta = { setAttribute: (_, value) => { meta.color = value; } };
  const triggerEvents = {};
  const trigger = { setAttribute: () => {}, addEventListener: (event, listener) => { triggerEvents[event] = listener; }, focus: () => {} };
  const options = { hidden: true };
  const radios = ['light', 'dark', 'system'].map((value) => ({ value, checked: false, addEventListener: (event, listener) => { radioEvents[value + ':' + event] = listener; }, focus: () => {} }));
  const control = { hidden: true, querySelectorAll: () => radios, querySelector: () => radios.find((radio) => radio.checked), addEventListener: () => {}, contains: () => true };
  const note = { hidden: true };
  let mounted = false;
  let stored = saved;
  const document = {
    documentElement: root,
    querySelector: (selector) => selector.startsWith('meta') ? meta : !mounted ? null
      : ({ '[data-theme-trigger]': trigger, '[data-theme-options]': options, '[data-theme-control]': control, '[data-theme-save-note]': note })[selector],
    querySelectorAll: () => mounted ? radios : [],
    addEventListener: (event, listener) => { events[event] = listener; },
  };
  const localStorage = {
    getItem: () => { if (blocked) throw new Error('Storage blocked'); return stored; },
    setItem: (_, value) => { if (blocked) throw new Error('Storage blocked'); stored = value; },
  };
  runInNewContext(script, {
    document, localStorage,
    window: { matchMedia: () => media, addEventListener: (event, listener) => { events[event] = listener; } },
  });
  return {
    root, meta, control, note, options,
    mount() { mounted = true; events.DOMContentLoaded(); },
    choose(value) { radioEvents[value + ':change'](); },
    get choice() { return radios.find((radio) => radio.checked)?.value; },
    open() { triggerEvents.click(); },
    system(value) { media.matches = value; events.media(); },
    storage(value, eventKey = key) { stored = value; events.storage({ key: eventKey, newValue: value }); },
    get saved() { return stored; },
  };
}

test('saved theme applies before controls mount, regardless of the system appearance', () => {
  const page = browser({ saved: 'dark' });
  assert.equal(page.root.dataset.theme, 'dark');
  assert.equal(page.meta.color, '#161e1b');
  assert.equal(page.control.hidden, true);
  page.mount();
  assert.equal(page.choice, 'dark');
  assert.equal(page.control.hidden, false);
});

test('automatic mode follows system changes; explicit choice stays fixed until reset', () => {
  const page = browser({ dark: true });
  page.mount();
  assert.equal(page.root.dataset.theme, 'dark');
  page.choose('light');
  page.system(false);
  page.system(true);
  assert.equal(page.root.dataset.theme, 'light');
  assert.equal(page.saved, 'light');
  page.choose('system');
  assert.equal(page.root.dataset.theme, 'dark');
  page.system(false);
  assert.equal(page.root.dataset.theme, 'light');
  assert.equal(page.saved, 'system');
});

test('invalid stored data falls back to automatic mode', () => {
  const page = browser({ saved: 'undefined', dark: true });
  page.mount();
  assert.equal(page.root.dataset.themePreference, 'system');
  assert.equal(page.choice, 'system');
  assert.equal(page.root.dataset.theme, 'dark');
});

test('blocked storage leaves appearance controls usable and explains temporary choice', () => {
  const page = browser({ blocked: true });
  page.mount();
  assert.equal(page.note.hidden, false);
  page.choose('dark');
  assert.equal(page.root.dataset.theme, 'dark');
  assert.equal(page.choice, 'dark');
  assert.equal(page.note.hidden, false);
});

test('other tabs synchronize appearance and clearing storage restores the system default', () => {
  const page = browser({ saved: 'light', dark: true });
  page.mount();
  page.storage('dark', 'unrelated');
  assert.equal(page.root.dataset.theme, 'light');
  page.storage('dark');
  assert.equal(page.root.dataset.theme, 'dark');
  assert.equal(page.choice, 'dark');
  page.storage(null, null);
  assert.equal(page.root.dataset.themePreference, 'system');
  assert.equal(page.root.dataset.theme, 'dark');
});
