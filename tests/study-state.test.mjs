import test from 'node:test';
import assert from 'node:assert/strict';
import { createSearchMatcher, normalizeSearch } from '../src/lib/search.js';
import { emptyProgress, parseProgress, toggleReviewed } from '../src/lib/progress.js';

const matchesSearch = (text, query) => createSearchMatcher(query)(normalizeSearch(text));

test('Arabic search ignores diacritics, tatweel and alif variants', () => {
  assert.equal(normalizeSearch('أَنَا مُتَـعَب'), 'انا متعب');
  assert.ok(matchesSearch('متعب أنا yorgunum', 'انا مُتعب'));
});

test('Turkish search preserves dotted and dotless i while matching case', () => {
  assert.ok(matchesSearch('şampiyon şampiyonum', 'ŞAMPİYON'));
  assert.equal(normalizeSearch('I'), 'ı');
  assert.equal(normalizeSearch('İ'), 'i');
  assert.ok(!matchesSearch('i', 'ı'));
  assert.ok(matchesSearch('güzel güzelsin جميل', 'GÜZELSİN'));
});

test('search matches inflections and Arabic meanings, including multiword queries', () => {
  assert.ok(matchesSearch('boş boşum boşsun فارغ متفرغ', 'boşsun'));
  assert.ok(matchesSearch('çok جدا', 'جِدًّا'));
  assert.ok(!matchesSearch('boş متفرغ', 'متفرغ طبيب'));
  assert.ok(matchesSearch('anything', '   '));
});

test('progress recovers from malformed, outdated or empty local data', () => {
  for (const raw of [null, '{broken', '{}', '{"version":2}', 'null']) {
    assert.deepEqual(parseProgress(raw, ['01', '02']), emptyProgress());
  }
});

test('restored progress only accepts published lesson identifiers', () => {
  const raw = JSON.stringify({ version: 1, lastLesson: 'javascript:alert(1)', reviewed: ['02', '02', '44', 1, null] });
  assert.deepEqual(parseProgress(raw, ['01', '02']), { version: 1, lastLesson: null, reviewed: ['02'] });
});

test('review can be marked, restored and removed without changing input', () => {
  const initial = { version: 1, lastLesson: '02', reviewed: [] };
  const marked = toggleReviewed(initial, '02');
  assert.deepEqual(initial.reviewed, []);
  assert.deepEqual(parseProgress(JSON.stringify(marked), ['01', '02']), marked);
  assert.deepEqual(toggleReviewed(marked, '02'), initial);
});
