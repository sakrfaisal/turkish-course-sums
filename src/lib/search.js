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

/** @param {string} query */
export function createSearchMatcher(query) {
  const terms = normalizeSearch(query).split(' ').filter(Boolean);
  /** @param {string} normalizedText */
  return (normalizedText) => terms.every((term) => normalizedText.includes(term));
}
