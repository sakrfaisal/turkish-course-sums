/**
 * Preserve Turkish dotted/dotless i; ignore Arabic diacritics and tatweel.
 * Display strings are never changed.
 * @param {string} value
 */
export function normalizeSearch(value) {
  return value
    .normalize('NFC')
    .toLocaleLowerCase('tr')
    .replace(/[\u064B-\u065F\u0670\u0640]/gu, '')
    .replace(/[أإآٱ]/gu, 'ا')
    .replace(/\s+/gu, ' ')
    .trim();
}

/** @param {string} text @param {string} query */
export function matchesSearch(text, query) {
  const haystack = normalizeSearch(text);
  return normalizeSearch(query).split(' ').filter(Boolean).every((word) => haystack.includes(word));
}
