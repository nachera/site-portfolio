import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onLocaleChange, t } from '../i18n/index.js';

gsap.registerPlugin(ScrollToPlugin, ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'power3.inOut';

// Off until initScrollLinks finishes the boot hash jump, so ScrollTrigger
// activation of #inicio doesn't wipe a deep-link hash before it's applied.
let syncHashOnScroll = false;

// Wired by initSectionNav so the post-hash jump can sync dots + arrows.
let applyActiveSection = null;

function resolveTarget(hash) {
  if (!hash || hash.length < 2) return null;
  const el = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!el) return null;
  return el.matches('[data-section]') ? el : el.querySelector('[data-section]') ?? el;
}

function durationFor(distance) {
  return gsap.utils.clamp(0.8, 1.6, 0.55 + distance / 3000);
}

function setHash(target) {
  const url = target.id === 'inicio'
    ? window.location.pathname + window.location.search
    : `#${target.id}`;
  if (url === window.location.hash || (target.id === 'inicio' && !window.location.hash)) return;
  history.replaceState(null, '', url);
}

function focusTarget(target) {
  if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
}

export function scrollToSection(target, { instant = false } = {}) {
  gsap.killTweensOf(window, 'scrollTo');

  if (instant || reducedMotion.matches) {
    const y = target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, y);
    focusTarget(target);
    return Promise.resolve();
  }

  const distance = Math.abs(target.getBoundingClientRect().top);
  if (distance < 4) {
    focusTarget(target);
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    gsap.to(window, {
      scrollTo: { y: target, autoKill: true },
      duration: durationFor(distance),
      ease: EASE,
      onComplete: () => {
        focusTarget(target);
        resolve();
      },
      onInterrupt: resolve,
    });
  });
}

export function initScrollLinks() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const target = resolveTarget(link.getAttribute('href'));
    if (!target) return;

    event.preventDefault();
    scrollToSection(target);
    setHash(target);
  });

  const initial = resolveTarget(window.location.hash);
  if (initial) {
    scrollToSection(initial, { instant: true });
    // Instant jump often skips ScrollTrigger onToggle — sync nav explicitly.
    applyActiveSection?.(initial.id);
    ScrollTrigger.refresh();
  }
  syncHashOnScroll = true;
}

export function initSectionNav() {
  const nav = document.querySelector('[data-section-nav]');
  const sections = [...document.querySelectorAll('[data-section]')];
  if (!nav || !sections.length) return;

  const lastIndex = sections.length - 1;
  const arrow = (dir) => `
    <svg class="section-nav__arrow section-nav__arrow--${dir}" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M15.4446 8.44444L10.0001 3L4.55566 8.44444M10.0001 3V17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  nav.innerHTML = `
    <button type="button" class="section-nav__step is-disabled" data-nav-prev aria-disabled="true">
      <span class="section-nav__label" data-nav-prev-label></span>
      ${arrow('prev')}
    </button>
    <ol class="section-nav__list">
      ${sections.map((section) => `
        <li>
          <a class="section-nav__link" href="#${section.id}" data-nav-link="${section.id}">
            <span class="section-nav__label"></span>
            <span class="section-nav__dot" aria-hidden="true"></span>
          </a>
        </li>`).join('')}
    </ol>
    <button type="button" class="section-nav__step" data-nav-next>
      <span class="section-nav__label" data-nav-next-label></span>
      ${arrow('next')}
    </button>`;

  const links = new Map(
    [...nav.querySelectorAll('[data-nav-link]')].map((link) => [link.dataset.navLink, link])
  );
  const prevBtn = nav.querySelector('[data-nav-prev]');
  const nextBtn = nav.querySelector('[data-nav-next]');
  const prevLabel = nav.querySelector('[data-nav-prev-label]');
  const nextLabel = nav.querySelector('[data-nav-next-label]');
  let activeIndex = 0;

  const setStepState = (btn, enabled) => {
    btn.classList.toggle('is-disabled', !enabled);
    btn.toggleAttribute('disabled', !enabled);
    btn.setAttribute('aria-disabled', String(!enabled));
  };

  const updateLabels = () => {
    sections.forEach((section) => {
      const label = links.get(section.id)?.querySelector('.section-nav__label');
      if (!label) return;
      label.textContent = section.id === 'inicio'
        ? t('nav.home')
        : section.querySelector('h2')?.textContent ?? section.id;
    });
    prevLabel.textContent = t('nav.prev');
    nextLabel.textContent = t('nav.next');
    prevBtn.setAttribute('aria-label', t('nav.prev'));
    nextBtn.setAttribute('aria-label', t('nav.next'));
  };

  const accentOf = (section) => {
    const styles = getComputedStyle(section);
    return (
      styles.getPropertyValue('--project-title-color').trim()
      || styles.getPropertyValue('--nav-accent').trim()
    );
  };

  const setActive = (id) => {
    const index = sections.findIndex((section) => section.id === id);
    if (index < 0) return;
    activeIndex = index;

    links.forEach((link, key) => {
      const active = key === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });

    const accent = accentOf(sections[index]);
    if (accent) {
      nav.style.setProperty('--nav-accent', accent);
      nav.style.setProperty('--project-title-color', accent);
    } else {
      nav.style.removeProperty('--nav-accent');
      nav.style.removeProperty('--project-title-color');
    }
    nav.dataset.activeSection = id;

    setStepState(prevBtn, activeIndex > 0);
    setStepState(nextBtn, activeIndex < lastIndex);
  };

  const goToOffset = (offset) => {
    const target = sections[activeIndex + offset];
    if (!target) return;
    scrollToSection(target);
    setHash(target);
  };

  prevBtn.addEventListener('click', () => goToOffset(-1));
  nextBtn.addEventListener('click', () => goToOffset(1));

  applyActiveSection = setActive;

  sections.forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onToggle: (self) => {
        if (!self.isActive) return;
        setActive(section.id);
        if (syncHashOnScroll) setHash(section);
      },
    });
  });

  updateLabels();
  // Prefer deep-link section over assuming #inicio (ScrollTriggers may still
  // report inicio while scroll is at 0, before initScrollLinks jumps).
  const boot = resolveTarget(window.location.hash) ?? sections[0];
  setActive(boot.id);
  onLocaleChange(updateLabels);
}
