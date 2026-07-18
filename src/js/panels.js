import gsap from 'gsap';
import { Observer } from 'gsap/Observer';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(Observer, ScrollToPlugin);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const DURATION = 0.95;
const EASE = 'power3.inOut';

/**
 * Navegación por paneles full-viewport:
 * wheel/touch/teclado → un gesto cambia de sección via ScrollToPlugin.
 * Sin barra visible (clase html.panel-snap).
 */
export function initPanelNav() {
  const panels = gsap.utils.toArray('.panel');
  if (panels.length < 2) return;

  if (reducedMotion) {
    // Scroll nativo; no hijack
    return {
      goTo: (i) => {
        const panel = panels[clampIndex(i, panels.length)];
        panel?.scrollIntoView({ behavior: 'smooth' });
      },
      getIndex: () => nearestIndex(panels),
      lock: () => {},
      unlock: () => {},
    };
  }

  document.documentElement.classList.add('panel-snap');

  let index = resolveHash(panels, window.location.hash);
  if (index < 0) index = 0;
  let animating = false;
  let locked = false;

  // Posición inicial sin animación
  gsap.set(window, { scrollTo: { y: panels[index], autoKill: false } });
  setPanelState(panels, index);

  function goTo(next, { instant = false } = {}) {
    if (locked && !instant) return;
    const target = clampIndex(next, panels.length);
    if (target === index && !instant) return;
    if (animating && !instant) return;

    animating = true;
    index = target;
    setPanelState(panels, index);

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
      duration: DURATION,
      ease: EASE,
      scrollTo: { y: panels[index], autoKill: false },
      overwrite: 'auto',
      onComplete: () => {
        animating = false;
      },
    });
  }

  Observer.create({
    type: 'wheel,touch',
    wheelSpeed: -1,
    tolerance: 36,
    preventDefault: true,
    onDown: () => {
      if (locked || shouldIgnoreGesture()) return;
      goTo(index - 1);
    },
    onUp: () => {
      if (locked || shouldIgnoreGesture()) return;
      goTo(index + 1);
    },
  });

  document.addEventListener(
    'keydown',
    (event) => {
      if (locked || shouldIgnoreGesture()) return;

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
    },
    { passive: false }
  );

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    const targetIndex = resolveHash(panels, href);
    if (targetIndex < 0) return;

    event.preventDefault();
    goTo(targetIndex);
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => goTo(index, { instant: true }), 120);
  });

  window.addEventListener('hashchange', () => {
    const fromHash = resolveHash(panels, window.location.hash);
    if (fromHash >= 0 && fromHash !== index) goTo(fromHash);
  });

  return {
    goTo,
    getIndex: () => index,
    lock: () => {
      locked = true;
    },
    unlock: () => {
      locked = false;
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

function setPanelState(panels, activeIndex) {
  panels.forEach((panel, i) => {
    panel.toggleAttribute('data-panel-active', i === activeIndex);
  });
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
