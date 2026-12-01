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
