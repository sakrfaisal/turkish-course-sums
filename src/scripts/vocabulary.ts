import { createSearchMatcher, normalizeSearch } from '../lib/search.js';

const vocabulary = document.querySelector<HTMLElement>('[data-vocabulary]');
if (vocabulary) {
  const search = vocabulary.querySelector<HTMLInputElement>('#word-search');
  const lesson = vocabulary.querySelector<HTMLSelectElement>('#word-lesson');
  const count = vocabulary.querySelector<HTMLElement>('[data-result-count]');
  const empty = vocabulary.querySelector<HTMLElement>('[data-empty-results]');
  const toggle = vocabulary.querySelector<HTMLButtonElement>('[data-toggle-meanings]');
  const label = toggle?.querySelector('[data-meanings-label]');
  const reset = vocabulary.querySelector<HTMLButtonElement>('[data-reset-search]');
  const status = document.querySelector('#site-status');
  const rows = Array.from(vocabulary.querySelectorAll<HTMLDetailsElement>('[data-word]'), (element) => ({
    element,
    lessons: JSON.parse(element.dataset.lessons ?? '[]') as string[],
    searchText: normalizeSearch(element.dataset.wordSearch ?? ''),
  }));
  const params = new URLSearchParams(location.search);
  const linkedLesson = params.get('lesson') ?? '';

  if (search) search.value = params.get('q') ?? '';
  if (lesson && Array.from(lesson.options).some((option) => option.value === linkedLesson)) {
    lesson.value = linkedLesson;
  }

  function filterWords() {
    const matchesQuery = createSearchMatcher(search?.value ?? '');
    const lessonId = lesson?.value;
    let visible = 0;
    for (const { element, lessons, searchText } of rows) {
      const matches = (!lessonId || lessons.includes(lessonId)) && matchesQuery(searchText);
      element.hidden = !matches;
      if (matches) visible++;
    }
    if (count) count.textContent = visible === 1 ? 'كلمة واحدة'
      : visible === 2 ? 'كلمتان'
      : visible.toLocaleString('ar-u-nu-arab') + (visible >= 3 && visible <= 10 ? ' كلمات' : ' كلمة');
    if (empty) empty.hidden = visible !== 0;
  }

  function clearFilters() {
    if (search) search.value = '';
    if (lesson) lesson.value = '';
    filterWords();
  }

  function openLinkedWord() {
    let id: string;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const linked = rows.find(({ element }) => element.id === id);
    if (!linked) return;
    clearFilters();
    linked.element.open = true;
    linked.element.scrollIntoView({ block: 'center' });
  }

  vocabulary.querySelector('form')?.addEventListener('submit', (event) => event.preventDefault());
  search?.addEventListener('input', filterWords);
  lesson?.addEventListener('change', filterWords);
  toggle?.addEventListener('click', () => {
    const hidden = vocabulary.toggleAttribute('data-recall');
    // Close examples that contain translations when starting recall.
    if (hidden) rows.forEach(({ element }) => { element.open = false; });
    toggle.setAttribute('aria-pressed', String(hidden));
    if (label) label.textContent = hidden ? 'أظهر المعاني' : 'أخفِ المعاني واختبر نفسك';
    if (status) status.textContent = hidden ? 'أُخفيت المعاني. افتح الكلمة لكشف معناها ومثالها.' : 'ظهرت معاني الكلمات.';
  });
  reset?.addEventListener('click', () => {
    clearFilters();
    search?.focus();
  });
  filterWords();
  if (location.hash) openLinkedWord();
  window.addEventListener('hashchange', openLinkedWord);
}
