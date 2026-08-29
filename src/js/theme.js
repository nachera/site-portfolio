/** Activa el botón de theme y preferencia del sistema / localStorage */
export const ENABLE_THEME_TOGGLE = false;

const STORAGE_KEY = 'portfolio-theme';
const DEFAULT_THEME = 'light';

function getPreferredTheme() {
  if (!ENABLE_THEME_TOGGLE) return DEFAULT_THEME;

  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const toggle = document.querySelector('[data-theme-toggle]');
  if (!toggle) return;

  const isDark = theme === 'dark';
  toggle.setAttribute('aria-pressed', String(isDark));
  toggle.setAttribute(
    'aria-label',
    isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro',
  );
}

export function initTheme() {
  applyTheme(getPreferredTheme());

  if (!ENABLE_THEME_TOGGLE) return;

  const toggle = document.querySelector('[data-theme-toggle]');
  if (!toggle) return;

  toggle.hidden = false;

  toggle.addEventListener('click', () => {
    const next =
      document.documentElement.getAttribute('data-theme') === 'dark'
        ? 'light'
        : 'dark';
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
  });
}
