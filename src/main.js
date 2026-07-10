import { projects } from './data/projects.js';
import { initAnimations } from './js/animations.js';
import { initTheme } from './js/theme.js';

function renderProjects() {
  const root = document.querySelector('[data-works]');
  if (!root) return;

  const list = projects.slice(0, 10);

  root.innerHTML = list
    .map((project) => {
      const inner = `
        <div>
          <h3 class="work-title">${escapeHtml(project.title)}</h3>
          <p class="work-meta">${escapeHtml(project.role)}</p>
        </div>
        <span class="work-year">${escapeHtml(String(project.year))}</span>
      `;

      if (project.url) {
        return `<li>
          <a class="work-item" data-work-item href="${escapeAttr(project.url)}" target="_blank" rel="noopener noreferrer">
            ${inner}
          </a>
        </li>`;
      }

      return `<li class="work-item" data-work-item>${inner}</li>`;
    })
    .join('');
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
initAnimations();
