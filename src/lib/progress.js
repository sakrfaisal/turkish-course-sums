export const PROGRESS_KEY = 'turkish-notebook.progress.v1';

/** @typedef {{ version: 1, lastLesson: string | null, reviewed: string[] }} Progress */
/** @returns {Progress} */
export const emptyProgress = () => ({ version: 1, lastLesson: null, reviewed: [] });

/** @param {string | null} raw @param {string[]} available @returns {Progress} */
export function parseProgress(raw, available) {
  try {
    const value = JSON.parse(raw || 'null');
    if (!value || value.version !== 1) return emptyProgress();
    return {
      version: 1,
      lastLesson: available.includes(value.lastLesson) ? value.lastLesson : null,
      reviewed: Array.isArray(value.reviewed)
        ? [...new Set(value.reviewed.filter((id) => typeof id === 'string' && available.includes(id)))]
        : [],
    };
  } catch {
    return emptyProgress();
  }
}

/** @param {Progress} progress @param {string} id @returns {Progress} */
export function toggleReviewed(progress, id) {
  return { ...progress, reviewed: progress.reviewed.includes(id)
    ? progress.reviewed.filter((value) => value !== id)
    : [...progress.reviewed, id] };
}
