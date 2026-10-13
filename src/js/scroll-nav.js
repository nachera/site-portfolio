import { gsap } from 'gsap';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onLocaleChange, t } from '../i18n/index.js';

gsap.registerPlugin(ScrollToPlugin, ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'power3.inOut';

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
    return;
  }

  const distance = Math.abs(target.getBoundingClientRect().top);

  gsap.to(window, {
    scrollTo: { y: target, autoKill: true },
    duration: durationFor(distance),
    ease: EASE,
    onComplete: () => focusTarget(target),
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
  if (initial) scrollToSection(initial, { instant: true });
}

export function initSectionNav() {
  const nav = document.querySelector('[data-section-nav]');
  const sections = [...document.querySelectorAll('[data-section]')];
  if (!nav || !sections.length) return;

  nav.innerHTML = `
    <ol class="section-nav__list">
      ${sections.map((section) => `
        <li>
          <a class="section-nav__link" href="#${section.id}" data-nav-link="${section.id}">
            <span class="section-nav__label"></span>
            <span class="section-nav__dot" aria-hidden="true"></span>
          </a>
        </li>`).join('')}
    </ol>`;

  const links = new Map(
    [...nav.querySelectorAll('[data-nav-link]')].map((link) => [link.dataset.navLink, link])
  );

  const updateLabels = () => {
    sections.forEach((section) => {
      const label = links.get(section.id)?.querySelector('.section-nav__label');
      if (!label) return;
      label.textContent = section.id === 'inicio'
        ? t('nav.home')
        : section.querySelector('h2')?.textContent ?? section.id;
    });
  };

  const setActive = (id) => {
    links.forEach((link, key) => {
      const active = key === id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  sections.forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onToggle: (self) => {
        if (self.isActive) setActive(section.id);
      },
    });
  });

  updateLabels();
  setActive(sections[0].id);
  onLocaleChange(updateLabels);
}
