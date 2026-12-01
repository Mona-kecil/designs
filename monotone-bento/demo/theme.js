// Monotone Bento: theme (system/light/dark) and density (simple/advanced).
//
// Load in <head> so a saved choice applies before first paint:
//   <script src="theme.js"></script>
// Controls only need attributes:
//   <button data-set-theme="system|light|dark">   <button data-set-view="simple|advanced">
(() => {
  const root = document.documentElement;
  const store = (key, value) => {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {}
  };
  const read = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };

  const savedTheme = read('theme');
  if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;
  if (read('view') === 'advanced') root.dataset.view = 'advanced';

  const sync = () => {
    const theme = root.dataset.theme ?? 'system';
    const view = root.dataset.view === 'advanced' ? 'advanced' : 'simple';
    document.querySelectorAll('[data-set-theme]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.setTheme === theme));
    });
    document.querySelectorAll('[data-set-view]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.setView === view));
    });
  };

  document.addEventListener('click', (e) => {
    const themeButton = e.target.closest('[data-set-theme]');
    if (themeButton) {
      const theme = themeButton.dataset.setTheme;
      if (theme === 'light' || theme === 'dark') root.dataset.theme = theme;
      else delete root.dataset.theme;
      store('theme', theme === 'system' ? null : theme);
      sync();
    }
    const viewButton = e.target.closest('[data-set-view]');
    if (viewButton) {
      root.dataset.view = viewButton.dataset.setView;
      store('view', root.dataset.view);
      sync();
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
})();
