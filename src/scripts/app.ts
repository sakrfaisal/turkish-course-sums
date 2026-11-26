import { matchesSearch } from '../lib/search.js';
import { emptyProgress, parseProgress, toggleReviewed, PROGRESS_KEY } from '../lib/progress.js';

const body = document.body;
const available: string[] = JSON.parse(body.dataset.availableLessons || '[]');
let progress = emptyProgress();
let canSave = true;
const status = document.querySelector<HTMLElement>('#site-status');
const number = (value: number) => value.toLocaleString('ar-u-nu-arab');

function announce(message: string) {
  if (status) status.textContent = message;
}

function readProgress() {
  try {
    progress = parseProgress(localStorage.getItem(PROGRESS_KEY), available);
  } catch {
    canSave = false;
  }
}

function saveProgress() {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    canSave = false;
  }
}

function updateProgressUI() {
  document.querySelectorAll<HTMLElement>('[data-reviewed-dot]').forEach((element) => {
    element.hidden = !progress.reviewed.includes(element.dataset.reviewedDot || '');
  });
  document.querySelectorAll<HTMLElement>('[data-lesson-status]').forEach((element) => {
    const reviewed = progress.reviewed.includes(element.dataset.lessonStatus || '');
    element.textContent = reviewed ? 'راجعته' : 'جاهز للمراجعة';
    element.dataset.complete = String(reviewed);
    element.closest('.catalogue-row')?.setAttribute('data-reviewed', String(reviewed));
  });
  document.querySelectorAll<HTMLElement>('[data-review-count]').forEach((element) => {
    element.textContent = number(progress.reviewed.length);
  });
  document.querySelectorAll<HTMLProgressElement>('[data-review-progress]').forEach((element) => {
    element.value = progress.reviewed.length;
    element.setAttribute('aria-valuetext', number(progress.reviewed.length) + ' من ' + number(available.length) + ' درسًا');
  });
  document.querySelectorAll<HTMLButtonElement>('[data-review-toggle]').forEach((button) => {
    const reviewed = progress.reviewed.includes(body.dataset.lesson || '');
    button.setAttribute('aria-pressed', String(reviewed));
    const label = button.querySelector('[data-review-label]');
    if (label) label.textContent = reviewed ? 'راجعته — إلغاء العلامة' : 'علّم الدرس: راجعته';
  });
  document.querySelectorAll<HTMLAnchorElement>('[data-resume-link]').forEach((link) => {
    const id = progress.lastLesson;
    if (!id) return;
    link.href = '/lessons/' + id + '/';
    const label = link.querySelector('[data-resume-label]');
    if (label) label.textContent = 'عد إلى الدرس ' + number(Number(id));
  });
  document.querySelectorAll<HTMLElement>('[data-storage-warning]').forEach((element) => {
    element.hidden = canSave;
  });
}

readProgress();
if (available.includes(body.dataset.lesson || '')) {
  progress.lastLesson = body.dataset.lesson || null;
  saveProgress();
}
updateProgressUI();

document.querySelectorAll<HTMLButtonElement>('[data-review-toggle]').forEach((button) => {
  button.addEventListener('click', () => {
    if (!available.includes(body.dataset.lesson || '')) return;
    if (canSave) readProgress();
    const id = body.dataset.lesson || '';
    progress = toggleReviewed(progress, id);
    progress.lastLesson = id;
    saveProgress();
    updateProgressUI();
    announce(canSave
      ? (progress.reviewed.includes(id) ? 'حُفظت علامة المراجعة في هذا المتصفح.' : 'أزيلت علامة المراجعة.')
      : 'تعذّر الحفظ الدائم. تغيّرت العلامة لهذه الصفحة فقط.');
  });
});

window.addEventListener('storage', (event) => {
  if (event.key === PROGRESS_KEY || event.key === null) {
    readProgress();
    updateProgressUI();
  }
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted && canSave) {
    readProgress();
    updateProgressUI();
  }
});

const vocabulary = document.querySelector<HTMLElement>('[data-vocabulary]');
if (vocabulary) {
  const search = vocabulary.querySelector<HTMLInputElement>('#word-search');
  const lesson = vocabulary.querySelector<HTMLSelectElement>('#word-lesson');
  const rows = Array.from(vocabulary.querySelectorAll<HTMLDetailsElement>('[data-word]'));
  const count = vocabulary.querySelector<HTMLElement>('[data-result-count]');
  const empty = vocabulary.querySelector<HTMLElement>('[data-empty-results]');
  const toggle = vocabulary.querySelector<HTMLButtonElement>('[data-toggle-meanings]');
  const reset = vocabulary.querySelector<HTMLButtonElement>('[data-reset-search]');
  let meaningsHidden = false;
  const params = new URLSearchParams(location.search);

  if (search) search.value = params.get('q') || '';
  if (lesson && available.includes(params.get('lesson') || '')) {
    lesson.value = params.get('lesson') || '';
  }

  function filterWords() {
    const query = search?.value || '';
    const lessonId = lesson?.value || '';
    let visible = 0;
    for (const row of rows) {
      const lessons: string[] = JSON.parse(row.dataset.lessons || '[]');
      const matches = matchesSearch(row.dataset.wordSearch || '', query)
        && (!lessonId || lessons.includes(lessonId));
      row.hidden = !matches;
      if (matches) visible++;
    }
    if (count) count.textContent = visible === 1 ? 'كلمة واحدة'
      : visible === 2 ? 'كلمتان'
      : number(visible) + (visible >= 3 && visible <= 10 ? ' كلمات' : ' كلمة');
    if (empty) empty.hidden = visible !== 0;
  }

  function setMeanings(hidden: boolean) {
    meaningsHidden = hidden;
    vocabulary!.querySelectorAll<HTMLElement>('[data-word-meaning]').forEach((element) => {
      element.hidden = hidden;
    });
    vocabulary!.querySelectorAll<HTMLElement>('[data-meaning-placeholder]').forEach((element) => {
      element.hidden = !hidden;
    });
    // Examples contain translations too: hide them while testing recall.
    rows.forEach((row) => { if (hidden) row.open = false; });
    toggle?.setAttribute('aria-pressed', String(hidden));
    const label = toggle?.querySelector('[data-meanings-label]');
    if (label) label.textContent = hidden ? 'أظهر المعاني' : 'أخفِ المعاني واختبر نفسك';
    announce(hidden ? 'أُخفيت المعاني. افتح الكلمة لكشف معناها ومثالها.' : 'ظهرت معاني الكلمات.');
  }

  vocabulary.querySelector('form')?.addEventListener('submit', (event) => event.preventDefault());
  search?.addEventListener('input', filterWords);
  lesson?.addEventListener('change', filterWords);
  toggle?.addEventListener('click', () => setMeanings(!meaningsHidden));
  reset?.addEventListener('click', () => {
    if (search) search.value = '';
    if (lesson) lesson.value = '';
    filterWords();
    search?.focus();
  });
  rows.forEach((row) => row.addEventListener('toggle', () => {
    const meaning = row.querySelector<HTMLElement>('[data-word-meaning]');
    const placeholder = row.querySelector<HTMLElement>('[data-meaning-placeholder]');
    if (meaningsHidden) {
      if (meaning) meaning.hidden = !row.open;
      if (placeholder) placeholder.hidden = row.open;
    }
  }));

  const openLinkedWord = () => {
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const linked = rows.find((row) => row.id === id);
    if (!linked) return;
    if (search) search.value = '';
    if (lesson) lesson.value = '';
    filterWords();
    linked.open = true;
    linked.scrollIntoView({ block: 'center' });
  };
  filterWords();
  if (location.hash) openLinkedWord();
  window.addEventListener('hashchange', openLinkedWord);
}
