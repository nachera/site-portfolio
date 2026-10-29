import es from './es.js';
import en from './en.js';

export const LOCALES = ['es', 'en'];
export const DEFAULT_LOCALE = 'es';
const STORAGE_KEY = 'portfolio-locale';

const catalogs = { es, en };
const listeners = new Set();
const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

let currentLocale = DEFAULT_LOCALE;

function localeFromBrowser() {
  try {
    const langs = navigator.languages?.length
      ? navigator.languages
      : [navigator.language];
    const isEn = langs.some((l) => String(l).toLowerCase().startsWith('en'));
    return isEn ? 'en' : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

function readStoredLocale() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (LOCALES.includes(stored)) return stored;
  } catch {
    
  }
  return localeFromBrowser();
}

function getByPath(obj, path) {
  return path.split('.').reduce((acc, key) => acc?.[key], obj);
}


export function tf(key, vars = {}) {
  let text = t(key);
  Object.entries(vars).forEach(([name, value]) => {
    text = text.replaceAll(`{${name}}`, String(value));
  });
  return text;
}

export function t(key) {
  const value = getByPath(catalogs[currentLocale], key);
  if (value != null) return value;
  return getByPath(catalogs[DEFAULT_LOCALE], key) ?? key;
}

export function getLocale() {
  return currentLocale;
}

export function onLocaleChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function setMeta(selector, value) {
  const el = document.querySelector(selector);
  if (el) el.setAttribute('content', value);
}

function applyMeta() {
  document.documentElement.lang = currentLocale;
  const title = t('meta.title');
  const description = t('meta.description');
  document.title = title;
  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[property="og:locale"]', currentLocale === 'en' ? 'en_US' : 'es_UY');
  setMeta('meta[name="twitter:title"]', title);
  setMeta('meta[name="twitter:description"]', description);
}

function applyI18nDom(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key) el.textContent = t(key);
  });

  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.dataset.i18nHtml;
    if (!key) return;
    const raw = t(key);
    el.innerHTML = raw
      .split('\n\n')
      .map((p) => p.replace(/\n/g, '<br>'))
      .join('<br><br>');
  });

  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    });
  });

  root.querySelectorAll('[data-i18n-tooltip]').forEach((el) => {
    const key = el.dataset.i18nTooltip;
    if (key) el.setAttribute('data-tooltip', t(key));
  });

  root.querySelectorAll('[data-cv-link]').forEach((cvLink) => {
    cvLink.setAttribute('href', t('hero.cvHref'));
  });
}

function syncLangThumb({ instant = true } = {}) {
  const root = document.querySelector('[data-lang-switch]');
  const thumb = root?.querySelector('[data-lang-thumb]');
  if (!root || !thumb) return;

  const activeBtn = root.querySelector('.lang-switch__btn.is-active');
  if (!activeBtn) return;

  const styles = getComputedStyle(root);
  const x = activeBtn.offsetLeft - (parseFloat(styles.paddingLeft) || 0);
  const y = activeBtn.offsetTop - (parseFloat(styles.paddingTop) || 0);
  const transform = `translate(${x}px, ${y}px)`;

  if (instant || reducedMotionMq.matches) {
    const prev = thumb.style.transition;
    thumb.style.transition = 'none';
    thumb.style.transform = transform;
    void thumb.offsetWidth;
    thumb.style.transition = prev;
    return;
  }

  thumb.style.transform = transform;
}

function syncLangSwitch({ instant = true } = {}) {
  const root = document.querySelector('[data-lang-switch]');
  if (!root) return;

  root.setAttribute('aria-label', t('lang.switchLabel'));
  root.dataset.locale = currentLocale;
  root.querySelectorAll('[data-locale]').forEach((btn) => {
    const active = btn.dataset.locale === currentLocale;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  syncLangThumb({ instant });
}

function notify({ animateLangThumb = false } = {}) {
  applyMeta();
  applyI18nDom();
  syncLangSwitch({ instant: !animateLangThumb });
  listeners.forEach((fn) => fn(currentLocale));
  document.dispatchEvent(
    new CustomEvent('portfolio:locale', { detail: { locale: currentLocale } })
  );
}

export function setLocale(next) {
  if (!LOCALES.includes(next) || next === currentLocale) return;
  currentLocale = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    
  }
  notify({ animateLangThumb: true });
}

export function initLocale() {
  currentLocale = readStoredLocale();
  notify();

  const switchRoot = document.querySelector('[data-lang-switch]');
  if (!switchRoot) return;

  switchRoot.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-locale]');
    if (!btn) return;
    setLocale(btn.dataset.locale);
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => syncLangThumb({ instant: true }), 80);
  });
}


export function localized(field, locale = currentLocale) {
  if (field == null) return '';
  if (typeof field === 'string') return field;
  return field[locale] ?? field[DEFAULT_LOCALE] ?? field.en ?? '';
}
