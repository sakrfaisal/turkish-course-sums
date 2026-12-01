(() => {
  const control = document.querySelector('[data-theme-control]');
  const trigger = document.querySelector('[data-theme-trigger]');
  const options = document.querySelector('[data-theme-options]');
  if (!control || !trigger || !options) return;

  const key = 'turkish-notebook.theme.v1';
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const colorScheme = document.querySelector('meta[name="color-scheme"]');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const note = document.querySelector('[data-theme-save-note]');
  const radios = control.querySelectorAll('input[name="site-theme"]');
  const valid = (value) => value === 'light' || value === 'dark' ? value : 'system';
  let preference = 'system';
  let canSave = true;

  function readPreference() {
    try {
      preference = valid(localStorage.getItem(key));
    } catch {
      canSave = false;
    }
  }

  function apply() {
    const theme = preference === 'system' ? (media.matches ? 'dark' : 'light') : preference;
    root.dataset.theme = theme;
    root.dataset.themePreference = preference;
    colorScheme?.setAttribute('content', preference === 'system' ? 'light dark' : preference);
    themeColor?.setAttribute('content', theme === 'dark' ? '#161e1b' : '#fafbf7');
    radios.forEach((input) => {
      input.checked = input.value === preference;
    });
    const label = { light: 'فاتح', dark: 'داكن', system: 'تلقائي' }[preference];
    trigger.setAttribute('title', 'المظهر: ' + label + ' — تغيير المظهر');
    if (note) note.hidden = canSave;
  }

  readPreference();
  apply();
  media.addEventListener('change', () => { if (preference === 'system') apply(); });
  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return;
    preference = valid(event.newValue);
    canSave = true;
    apply();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted && canSave) { readPreference(); apply(); }
  });
  control.hidden = false;

  function close(returnFocus = false) {
    options.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (returnFocus) trigger.focus();
  }

  trigger.addEventListener('click', () => {
    const opening = options.hidden;
    options.hidden = !opening;
    trigger.setAttribute('aria-expanded', String(opening));
    if (opening) control.querySelector('input:checked')?.focus();
  });
  radios.forEach((input) => {
    input.addEventListener('change', () => {
      preference = valid(input.value);
      try {
        localStorage.setItem(key, preference);
        canSave = true;
      } catch {
        canSave = false;
      }
      apply();
    });
  });
  control.addEventListener('click', (event) => {
    const target = event.target;
    if (!target.closest('label') || (target.matches('input') && event.detail === 0)) return;
    // Let the label activate its radio before closing. Arrow keys keep the chooser open.
    setTimeout(() => close(true), 0);
  });
  document.addEventListener('click', (event) => {
    if (!control.contains(event.target)) close();
  });
  control.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { close(true); event.preventDefault(); }
  });
  control.addEventListener('focusout', (event) => {
    // A label click can blur the previous radio before activating its own radio.
    if (event.relatedTarget && !control.contains(event.relatedTarget)) close();
  });
})();
