// Inlined in <head> so the saved appearance applies before the first paint.
(() => {
  let saved;
  try { saved = localStorage.getItem('turkish-notebook.theme.v1'); } catch {
    // The site follows the system appearance when storage is unavailable.
  }
  const preference = saved === 'light' || saved === 'dark' ? saved : 'system';
  const theme = preference === 'system'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : preference;
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.themePreference = preference;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', preference === 'system' ? 'light dark' : preference);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#161e1b' : '#fafbf7');
})();
