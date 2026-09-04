import { projects } from './data/projects.js';
import { initLocale, localized, onLocaleChange } from './i18n/index.js';
import { initGhostButtonSpotlight } from './js/ghost-button.js';
import { initAnimations } from './js/animations.js';
import { initPanelNav } from './js/panels.js';
import { initProjectModal } from './js/project-modal.js';
import { initWorksCarousel } from './js/works-carousel.js';
import { initTheme } from './js/theme.js';

function renderProjects() {
  const root = document.querySelector('[data-works]');
  if (!root) return;

  const list = projects.slice(0, 10);

  root.innerHTML = list
    .map((project) => {
      const tone = toneFromId(project.id);
      const coverMobile =
        Array.isArray(project.galleryMobile) && project.galleryMobile[0]
          ? project.galleryMobile[0]
          : null;
      const thumbDesktop = project.cover
        ? `<img class="work-card__thumb work-card__thumb--desktop" src="${escapeAttr(project.cover)}" alt="" loading="eager" decoding="async" />`
        : '';
      const thumbMobile = coverMobile
        ? `<img class="work-card__thumb work-card__thumb--mobile" src="${escapeAttr(coverMobile)}" alt="" loading="lazy" decoding="async" />`
        : '';
      const media = `
        <div class="work-card__placeholder${project.cover ? ' has-thumb' : ''}${coverMobile ? ' has-mobile' : ''}" data-tone="${tone}"${project.cover ? '' : ' aria-hidden="true"'}>
          ${thumbDesktop}
          ${thumbMobile}
        </div>
      `;

      return `
        <li>
          <button
            type="button"
            class="work-card"
            data-work-item
            data-project-id="${escapeAttr(project.id)}"
            data-flip
          >
            <div class="work-card__media" data-card-media>
              ${media}
            </div>
            <div class="work-card__info">
              <h3 class="work-title">${escapeHtml(project.title)}</h3>
              <p class="work-meta">${escapeHtml(localized(project.role))}</p>
            </div>
          </button>
        </li>
      `;
    })
    .join('');
}

function updateProjectRoles() {
  document.querySelectorAll('[data-work-item]').forEach((card) => {
    const project = projects.find((p) => p.id === card.dataset.projectId);
    const meta = card.querySelector('.work-meta');
    if (project && meta) meta.textContent = localized(project.role);
  });
}

function toneFromId(id) {
  const n = Number(String(id).replace(/\D/g, '')) || 1;
  return String(((n - 1) % 4) + 1);
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("'", '&#39;');
}

function setYear() {
  const el = document.querySelector('[data-year]');
  if (el) el.textContent = String(new Date().getFullYear());
}

initTheme();
initLocale();
onLocaleChange(() => updateProjectRoles());
renderProjects();
setYear();
initWorksCarousel();
initDesktopLayoutReload();
const panelNav = initPanelNav();
initProjectModal({ projects, panelNav });
initGhostButtonSpotlight();
initAnimations();

/**
 * Al volver de mobile (carousel) a desktop, el reveal GSAP de works puede
 * quedar inconsistente. Reload limpio preserva hash + localStorage (theme/lang).
 * Espera a que el carousel haga disable (~80ms) antes de recargar.
 */
function initDesktopLayoutReload() {
  const desktopMq = window.matchMedia('(min-width: 768px)');
  let wasDesktop = desktopMq.matches;
  let timer = null;

  const reloadFromMobile = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      window.location.reload();
    }, 120);
  };

  desktopMq.addEventListener('change', () => {
    const nowDesktop = desktopMq.matches;
    if (nowDesktop && !wasDesktop) reloadFromMobile();
    wasDesktop = nowDesktop;
  });

  // Backup: algunos device-toolbars no disparan matchMedia de forma fiable
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const nowDesktop = window.innerWidth >= 768;
      if (nowDesktop && !wasDesktop) {
        wasDesktop = true;
        reloadFromMobile();
      } else {
        wasDesktop = nowDesktop;
      }
    }, 100);
  });
}
