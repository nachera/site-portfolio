import gsap from 'gsap';
import { Observer } from 'gsap/Observer';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { initWorksReveal } from './animations.js';

gsap.registerPlugin(Observer, ScrollToPlugin);

const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Histéresis: evita flip native↔snap al maximizar (el alto cruza el umbral varias veces). */
const SHORT_ENTER_MAX = 880;
const SHORT_EXIT_MIN = 940;
const MODE_DEBOUNCE_MS = 160;

let shortDesktopActive =
  window.innerWidth >= 768 && window.innerHeight <= SHORT_ENTER_MAX;

function isShortDesktop() {
  if (window.innerWidth < 768) {
    shortDesktopActive = false;
    return false;
  }
  const h = window.innerHeight;
  if (shortDesktopActive) {
    if (h >= SHORT_EXIT_MIN) shortDesktopActive = false;
  } else if (h <= SHORT_ENTER_MAX) {
    shortDesktopActive = true;
  }
  return shortDesktopActive;
}

function shouldUseNativeScroll() {
  return reducedMotionMq.matches || isShortDesktop();
}

const DURATION_DESKTOP = 0.95;
const DURATION_MOBILE = 0.8;
const EASE = 'ease.inOut';
const mobilePanelMq = window.matchMedia('(max-width: 767px)');

function panelDuration() {
  return mobilePanelMq.matches ? DURATION_MOBILE : DURATION_DESKTOP;
}

/**
 * Navegación por paneles full-viewport:
 * - Panel snap: wheel / touch / teclado → un gesto cambia de sección (sin scrollbar)
 * - prefers-reduced-motion o desktop bajo (histéresis ~880–940px): scroll nativo + barra
 */
export function initPanelNav() {
  const panels = gsap.utils.toArray('.panel');
  if (panels.length < 2) return;

  const worksReveal = initWorksReveal();

  let api = null;
  let cleanup = () => { };
  let currentMode = null;
  let modeTimer = null;

  const applyMode = () => {
    const next = shouldUseNativeScroll() ? 'native' : 'snap';
    if (next === currentMode) return;

    cleanup();
    document.documentElement.classList.remove('panel-snap');
    currentMode = next;

    if (next === 'native') {
      const native = setupNativeScroll(panels, worksReveal);
      api = native.api;
      cleanup = native.cleanup;
    } else {
      const snap = setupPanelSnap(panels, worksReveal);
      api = snap.api;
      cleanup = snap.cleanup;
    }
  };

  const scheduleApplyMode = () => {
    clearTimeout(modeTimer);
    modeTimer = setTimeout(applyMode, MODE_DEBOUNCE_MS);
  };

  applyMode();
  reducedMotionMq.addEventListener('change', applyMode);
  window.addEventListener('resize', scheduleApplyMode);

  return {
    goTo: (i, opts) => api?.goTo(i, opts),
    getIndex: () => api?.getIndex?.() ?? 0,
    lock: () => api?.lock?.(),
    unlock: () => api?.unlock?.(),
  };
}

/** Scroll nativo (reduced-motion o desktop con viewport bajo) */
function setupNativeScroll(panels, worksReveal) {
  let lastIndex = nearestIndex(panels);

  const syncScene = () => {
    const i = nearestIndex(panels);
    setAtmosphereScene(i, panels.length);
    worksReveal.sync(i, panels, {
      instant: Math.abs(i - lastIndex) !== 1,
      fromIndex: lastIndex,
    });
    lastIndex = i;
  };

  syncScene();
  window.addEventListener('scroll', syncScene, { passive: true });

  const onClick = (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const targetIndex = resolveHash(panels, href);
    if (targetIndex < 0) return;
    event.preventDefault();
    panels[targetIndex]?.scrollIntoView({ behavior: 'smooth' });
  };
  document.addEventListener('click', onClick);

  const fromHash = resolveHash(panels, window.location.hash);
  if (fromHash > 0) {
    panels[fromHash]?.scrollIntoView({ behavior: 'auto' });
    lastIndex = fromHash;
    syncScene();
  }

  return {
    api: {
      goTo: (i) => {
        const panel = panels[clampIndex(i, panels.length)];
        panel?.scrollIntoView({ behavior: 'smooth' });
      },
      getIndex: () => nearestIndex(panels),
      lock: () => { },
      unlock: () => { },
    },
    cleanup: () => {
      window.removeEventListener('scroll', syncScene);
      document.removeEventListener('click', onClick);
    },
  };
}

/** Panel snap (desktop alto + mobile) */
function setupPanelSnap(panels, worksReveal) {
  document.documentElement.classList.add('panel-snap');

  const hashIndex = resolveHash(panels, window.location.hash);
  let index =
    window.scrollY > window.innerHeight * 0.25
      ? nearestIndex(panels)
      : hashIndex >= 0
        ? hashIndex
        : 0;
  let animating = false;
  let locked = false;

  gsap.set(window, { scrollTo: { y: panels[index], autoKill: false } });
  setPanelState(panels, index, { instant: true, worksReveal });

  function goTo(next, { instant = false } = {}) {
    if (locked && !instant) return;
    const target = clampIndex(next, panels.length);
    if (target === index && !instant) return;
    if (animating && !instant) return;

    animating = true;
    const fromIndex = index;
    index = target;
    setPanelState(panels, index, { instant, worksReveal, fromIndex });

    const hash = panelHash(panels[index]);
    if (hash && window.location.hash !== hash) {
      history.replaceState(null, '', hash);
    }

    if (instant) {
      gsap.set(window, { scrollTo: { y: panels[index], autoKill: false } });
      animating = false;
      return;
    }

    gsap.to(window, {
      duration: panelDuration(),
      ease: EASE,
      scrollTo: { y: panels[index], autoKill: false },
      overwrite: 'auto',
      onComplete: () => {
        animating = false;
      },
    });
  }

  const observer = Observer.create({
    type: 'wheel,touch',
    wheelSpeed: -1,
    tolerance: 36,
    preventDefault: true,
    onDown: (self) => {
      if (locked || shouldIgnorePanelGesture(self)) return;
      goTo(index - 1);
    },
    onUp: (self) => {
      if (locked || shouldIgnorePanelGesture(self)) return;
      goTo(index + 1);
    },
  });

  const onKeydown = (event) => {
    if (locked || shouldIgnorePanelGesture()) return;

    const next =
      event.code === 'ArrowDown' ||
      event.code === 'PageDown' ||
      event.code === 'Space' ||
      event.key === ' ';
    const prev = event.code === 'ArrowUp' || event.code === 'PageUp';

    if (next) {
      event.preventDefault();
      goTo(index + 1);
    } else if (prev) {
      event.preventDefault();
      goTo(index - 1);
    } else if (event.code === 'Home') {
      event.preventDefault();
      goTo(0);
    } else if (event.code === 'End') {
      event.preventDefault();
      goTo(panels.length - 1);
    }
  };
  document.addEventListener('keydown', onKeydown, { passive: false });

  const onClick = (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    const targetIndex = resolveHash(panels, href);
    if (targetIndex < 0) return;

    event.preventDefault();
    goTo(targetIndex);
  };
  document.addEventListener('click', onClick);

  let resizeTimer;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => goTo(index, { instant: true }), 120);
  };
  window.addEventListener('resize', onResize);

  const onHashChange = () => {
    const fromHash = resolveHash(panels, window.location.hash);
    if (fromHash >= 0 && fromHash !== index) goTo(fromHash);
  };
  window.addEventListener('hashchange', onHashChange);

  return {
    api: {
      goTo,
      getIndex: () => index,
      lock: () => {
        locked = true;
        observer.disable();
      },
      unlock: () => {
        locked = false;
        observer.enable();
      },
    },
    cleanup: () => {
      observer.kill();
      document.removeEventListener('keydown', onKeydown);
      document.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('hashchange', onHashChange);
      clearTimeout(resizeTimer);
    },
  };
}

function clampIndex(i, length) {
  return Math.max(0, Math.min(length - 1, i));
}

function nearestIndex(panels) {
  const y = window.scrollY + window.innerHeight * 0.35;
  let best = 0;
  let bestDist = Infinity;
  panels.forEach((panel, i) => {
    const dist = Math.abs(panel.offsetTop - y);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  });
  return best;
}

function resolveHash(panels, hash) {
  const id = (hash || '').replace(/^#/, '');
  if (!id || id === 'top' || id === 'inicio') return 0;

  const el = document.getElementById(id);
  if (!el) return -1;

  const direct = panels.indexOf(el);
  if (direct >= 0) return direct;

  return panels.findIndex((panel) => panel.contains(el));
}

function panelHash(panel) {
  if (panel.id) return `#${panel.id}`;
  if (panel === document.querySelector('.panel')) return '#top';
  return '';
}

function setPanelState(
  panels,
  activeIndex,
  { instant = false, worksReveal, fromIndex = activeIndex } = {}
) {
  panels.forEach((panel, i) => {
    panel.toggleAttribute('data-panel-active', i === activeIndex);
  });
  setAtmosphereScene(activeIndex, panels.length);
  worksReveal?.sync(activeIndex, panels, { instant, fromIndex });
}

function setAtmosphereScene(sceneIndex, panelCount = 2) {
  const atmosphere = document.querySelector('[data-atmosphere]');
  if (!atmosphere) return;
  atmosphere.setAttribute(
    'data-scene',
    String(clampIndex(sceneIndex, panelCount))
  );
}

function shouldIgnoreGesture() {
  const el = document.activeElement;
  if (!el || el === document.body) return false;
  const tag = el.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    el.isContentEditable
  );
}

/**
 * Evita que el snap compita con modal, carousel horizontal, etc.
 */
function shouldIgnorePanelGesture(self) {
  if (shouldIgnoreGesture()) return true;
  if (document.documentElement.classList.contains('modal-open')) return true;

  const carousel = document.querySelector('[data-works-carousel]');
  if (carousel?.classList.contains('is-dragging')) return true;

  const target = self?.event?.target ?? self?.target;
  if (!target?.closest) return false;

  const inCarouselZone = target.closest(
    '[data-works-viewport], [data-works-controls], [data-works-carousel]'
  );
  if (!inCarouselZone) return false;

  const dx = Math.abs(self?.deltaX ?? 0);
  const dy = Math.abs(self?.deltaY ?? 0);
  if (dx === 0 && dy === 0) return true;

  return dx >= dy;
}
