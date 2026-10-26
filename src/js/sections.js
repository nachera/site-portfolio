import { FALLBACK_GRADIENT, projects } from '../data/projects.js';
import { localized, onLocaleChange, tf } from '../i18n/index.js';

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

function sectionTemplate(project) {
  const slug = escapeHtml(project.slug);

  return `
    <section class="section project${project.overDark ? ' over-dark' : ''}" id="${slug}" tabindex="-1" aria-labelledby="${slug}-title" data-section data-project-id="${escapeHtml(project.id)}">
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
            <button type="button" class="btn btn-primary" data-project-more aria-expanded="false">
              <span data-i18n="project.more"></span>
            </button>
          </div>
        </div>
      </div>
        <div class="project__showcase" data-project-showcase data-device="mobile">
        <div class="project__showcase-heading" data-showcase-heading>
          <button type="button" class="project__close" data-project-close>
            <svg class="section-nav__arrow" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M15.4446 8.44444L10.0001 3L4.55566 8.44444M10.0001 3V17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <p class="project__showcase-title" data-showcase-title aria-hidden="true"></p>
        </div>
        <div class="project__pairs" data-project-pairs></div>
        <div class="project__showcase-nav">
          <button type="button" class="project__pair-nav project__pair-nav--prev" data-pair-prev>
            <svg class="section-nav__arrow" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M15.4446 8.44444L10.0001 3L4.55566 8.44444M10.0001 3V17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <div class="project__bullets" data-project-bullets role="tablist"></div>
          <button type="button" class="project__pair-nav project__pair-nav--next" data-pair-next>
            <svg class="section-nav__arrow" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M15.4446 8.44444L10.0001 3L4.55566 8.44444M10.0001 3V17" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
          <button type="button" class="project__device" data-device-switch>
            <svg class="project__device-icon project__device-icon--desktop" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="2.5" y="3.25" width="15" height="9.5" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
              <path d="M7 16.25h6M10 12.75v3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <svg class="project__device-icon project__device-icon--mobile" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <rect x="6.25" y="2.25" width="7.5" height="15.5" rx="1.75" stroke="currentColor" stroke-width="1.5"/>
              <path d="M9 15.75h2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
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
    .map((project) => sectionTemplate(project))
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
