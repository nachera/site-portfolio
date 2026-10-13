import { initLocale } from './i18n/index.js';
import { initMotion } from './js/motion.js';
import { initScrollLinks, initSectionNav } from './js/scroll-nav.js';
import { renderProjectSections } from './js/sections.js';

renderProjectSections();
initLocale();
initSectionNav();
initMotion();
initScrollLinks();
