import { FALLBACK_GRADIENT, projects } from '../data/projects.js';
import { localized, onLocaleChange, tf } from '../i18n/index.js';

const ARROW_DOWN = `
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M15.4444 11.5556L10 17L4.55556 11.5556M10 17V3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`;

const ARROW_UP = `
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M4.55556 8.44444L10 3L15.4444 8.44444M10 3V17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`;

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function summaryToHtml(text, { overDark = false } = {}) {
  const classAttr = overDark ? ' class="over-dark"' : '';
  return text
    .split('\n')
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => {
      const html = escapeHtml(paragraph).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      return `<p${classAttr}>${html}</p>`;
    })
    .join('');
}

function sectionTemplate(project, index) {
  const next = projects[index + 1];
  const nextHref = next ? `#${next.slug}` : '#inicio';
  const nextKey = next ? 'project.next' : 'project.backHome';
  const slug = escapeHtml(project.slug);

  return `
    <section class="section project" id="${slug}" tabindex="-1" aria-labelledby="${slug}-title" data-section data-project-id="${escapeHtml(project.id)}">
      <div class="section__inner project__inner">
        <figure class="project__media">
          <img class="project__layer" src="${escapeHtml(project.cover.desktop)}" alt="" width="1200" height="675" loading="lazy" decoding="async" data-layer="desktop" data-project-image />
          <img class="project__layer" src="${escapeHtml(project.cover.mobile)}" alt="" width="1200" height="675" loading="lazy" decoding="async" data-layer="mobile" />
        </figure>
        <div class="project__content">
          <h2 class="project__title" id="${slug}-title" data-reveal>${escapeHtml(project.title)}</h2>
          <p class="project__role" data-reveal data-project-role></p>
          <div class="project__summary" data-reveal data-project-summary></div>
          <div class="project__actions" data-reveal>
            <a class="btn btn-primary" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">
              <span data-i18n="project.liveSite"></span>
            </a>
            <a class="btn btn-ghost" href="${nextHref}">
              <span data-i18n="${nextKey}"></span>
              ${next ? ARROW_DOWN : ARROW_UP}
            </a>
          </div>
        </div>
      </div>
    </section>`;
}

function updateLocalizedContent(root) {
  root.querySelectorAll('[data-project-id]').forEach((section) => {
    const project = projects.find((p) => p.id === section.dataset.projectId);
    if (!project) return;

    section.querySelector('[data-project-role]').textContent = localized(project.role);
    section.querySelector('[data-project-summary]').innerHTML = summaryToHtml(localized(project.summary), {
      overDark: Boolean(project.overDark),
    });
    section.querySelector('[data-project-image]').alt = tf('project.imageAlt', { title: project.title });
  });
}

export function renderProjectSections() {
  const root = document.querySelector('[data-projects]');
  if (!root) return;

  root.innerHTML = projects
    .map((project, index) => sectionTemplate(project, index))
    .join('');

  root.querySelectorAll('[data-project-id]').forEach((section) => {
    const project = projects.find((p) => p.id === section.dataset.projectId);
    section.style.setProperty('--project-gradient', project?.gradient || FALLBACK_GRADIENT);
    if (project?.bg) {
      section.style.setProperty('--project-bg-layer', `url("${project.bg}")`);
    }
    if (project?.titleColor) {
      section.style.setProperty('--project-title-color', project.titleColor);
    }
  });

  onLocaleChange(() => updateLocalizedContent(root));
}
