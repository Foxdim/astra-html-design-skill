// Run before CSS and the body. Only explicit choices belong in storage.
(() => {
  const root = document.documentElement;
  const key = 'astra.workshop.appearance';
  const device = window.matchMedia?.('(prefers-color-scheme: dark)');
  let mode = 'system';
  let picker;
  let unsaved = false;

  function apply() {
    const theme = mode === 'system' ? (device?.matches ? 'dark' : 'light') : mode;
    root.dataset.theme = theme;
    if (root.hasAttribute('data-bootstrap')) root.dataset.bsTheme = theme;
    if (picker) {
      for (const radio of picker.querySelectorAll('input')) radio.checked = radio.value === mode;
    }
  }

  function restore() {
    try {
      const saved = localStorage.getItem(key);
      mode = saved === 'light' || saved === 'dark' ? saved : 'system';
    } catch {
      // Keep the in-memory mode when storage is unavailable.
    }
    apply();
  }

  restore();
  device?.addEventListener('change', () => {
    if (mode === 'system') apply();
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && !unsaved) restore();
    else apply();
  });
  document.addEventListener('DOMContentLoaded', () => {
    picker = document.querySelector('.theme-picker');
    apply();
    picker.hidden = false;
    picker.addEventListener('change', event => {
      mode = event.target.value;
      apply();
      try {
        if (mode === 'system') localStorage.removeItem(key);
        else localStorage.setItem(key, mode);
        unsaved = false;
      } catch {
        unsaved = true;
      }
      document.getElementById('theme-note').textContent = unsaved
        ? 'This theme is active, but your browser could not save the change.' : '';
    });
  });
})();
