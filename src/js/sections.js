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

function footerMarkup() {
  return `
      <footer class="site-footer">
        <div class="site-footer__inner">
          <p class="site-footer__copy">
            <span class="site-footer__name">Ignacio Correa</span>
            <span class="site-footer__sep" aria-hidden="true"></span>
            <span class="site-footer__role">UX/UI + Frontend</span>
          </p>
          <div class="site-footer__links">
            <span class="has-tooltip" data-tooltip="LinkedIn">
              <a class="site-footer__link" href="https://www.linkedin.com/in/ignacio-correa-936044a4/" rel="noopener noreferrer" target="_blank" aria-label="LinkedIn">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M6.15001 16H3.175V6.6375H6.15001V16ZM4.6625 5.325C3.7 5.325 3 4.625 3 3.6625C3 2.7 3.7875 2 4.6625 2C5.625 2 6.325 2.7 6.325 3.6625C6.325 4.625 5.625 5.325 4.6625 5.325ZM17 16H14.025V10.925C14.025 9.4375 13.4125 9 12.5375 9C11.6625 9 10.7875 9.7 10.7875 11.0125V16H7.8125V6.6375H10.6125V7.95C10.875 7.3375 11.925 6.375 13.4125 6.375C15.075 6.375 16.825 7.3375 16.825 10.225V16H17Z" fill="currentColor"/>
                </svg>
              </a>
            </span>
            <span class="has-tooltip" data-i18n-tooltip="hero.cvTooltip">
              <a class="site-footer__link" href="/cv-ignacio-correa.pdf" target="_blank" data-cv-link data-i18n-attr="aria-label:hero.cvLabel" aria-label="Curriculum vitae">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M15.25 12V10.0312C15.25 8.63328 14.1167 7.5 12.7188 7.5H11.5938C11.1278 7.5 10.75 7.12224 10.75 6.65625V5.53125C10.75 4.13328 9.61672 3 8.21875 3H6.8125M6.8125 12.5625H12.4375M6.8125 14.8125H9.625M8.5 3H4.84375C4.37776 3 4 3.37776 4 3.84375V16.7812C4 17.2472 4.37776 17.625 4.84375 17.625H14.4062C14.8722 17.625 15.25 17.2472 15.25 16.7812V9.75C15.25 6.02208 12.2279 3 8.5 3Z" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </a>
            </span>
            <span class="has-tooltip" data-tooltip="Email">
              <a class="site-footer__link" href="mailto:nachocorrea22@gmail.com" aria-label="Email">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path d="M18.125 5.625V14.375C18.125 15.4105 17.2855 16.25 16.25 16.25H3.75C2.71447 16.25 1.875 15.4105 1.875 14.375V5.625M18.125 5.625C18.125 4.58947 17.2855 3.75 16.25 3.75H3.75C2.71447 3.75 1.875 4.58947 1.875 5.625M18.125 5.625V5.82726C18.125 6.47837 17.7872 7.08287 17.2327 7.42412L10.9827 11.2703C10.38 11.6411 9.61996 11.6411 9.01732 11.2703L2.76732 7.42412C2.21279 7.08287 1.875 6.47837 1.875 5.82726V5.625" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </a>
            </span>
          </div>
        </div>
      </footer>`;
}

function sectionTemplate(project, { last = false } = {}) {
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
      ${last ? footerMarkup() : ''}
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

  const lastIndex = projects.length - 1;
  root.innerHTML = projects
    .map((project, index) => sectionTemplate(project, { last: index === lastIndex }))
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
