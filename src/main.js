import { projects } from './data/projects.js';
import { initAnimations } from './js/animations.js';
import { initPanelNav } from './js/panels.js';
import { initProjectModal } from './js/project-modal.js';
import { initTheme } from './js/theme.js';

function renderProjects() {
  const root = document.querySelector('[data-works]');
  if (!root) return;

  const list = projects.slice(0, 10);

  root.innerHTML = list
    .map((project) => {
      const tone = toneFromId(project.id);
      const thumb = project.cover
        ? `<img class="work-card__thumb" src="${escapeAttr(project.cover)}" alt="" loading="lazy" decoding="async" />`
        : '';
      const media = `
        <div class="work-card__placeholder${project.cover ? ' has-thumb' : ''}" data-tone="${tone}"${project.cover ? '' : ' aria-hidden="true"'}>
          ${thumb}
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
              <p class="work-meta">${escapeHtml(project.role)}</p>
              <span class="work-year">${escapeHtml(String(project.year))}</span>
            </div>
          </button>
        </li>
      `;
    })
    .join('');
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
renderProjects();
setYear();
const panelNav = initPanelNav();
initProjectModal({ projects, panelNav });
initAnimations();
