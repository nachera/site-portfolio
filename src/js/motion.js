import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { onLocaleChange } from '../i18n/index.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const FONT_WAIT_MS = 800;
const IMAGE_WAIT_MS = 600;

function endBoot() {
  document.documentElement.classList.remove('is-booting');
}

function waitForFonts() {
  if (!document.fonts?.ready) return Promise.resolve();
  return Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS)),
  ]);
}

function heroIntro() {
  const title = document.querySelector('[data-intro="title"]');
  const q = (key) => gsap.utils.toArray(`[data-intro="${key}"]`);

  const split = SplitText.create(title, { type: 'lines, chars', mask: 'lines' });

  const tl = gsap.timeline({
    defaults: { ease: 'expo.out' },
    onComplete: () => split.revert(),
  });

  tl.from(split.chars, { yPercent: 140, duration: 1.3, stagger: 0.035 })
    .from(q('brand'), { y: 24, autoAlpha: 0, duration: 1 }, 0.35)
    .fromTo(
      q('photo'),
      { clipPath: 'circle(0% at 50% 50%)' },
      { clipPath: 'circle(50% at 50% 50%)', duration: 1.4, ease: 'expo.inOut', clearProps: 'clipPath' },
      0.3
    )
    .from(q('photo').map((el) => el.querySelector('img')), { scale: 1.35, duration: 1.8 }, 0.3)
    .from(q('copy'), { y: 32, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.6)
    .from(q('actions'), { y: 20, autoAlpha: 0, duration: 1 }, 0.85)
    .from(q('cta'), { y: 20, autoAlpha: 0, duration: 1 }, 0.95)
    .from(q('chrome'), { autoAlpha: 0, duration: 1.2, ease: 'power2.out' }, 1);

  return tl;
}

function heroScrollOut() {
  const inner = document.querySelector('[data-hero-inner]');
  if (!inner) return;

  gsap.to(inner, {
    yPercent: -8,
    scale: 0.96,
    autoAlpha: 0.25,
    ease: 'none',
    scrollTrigger: {
      trigger: inner.closest('[data-section]'),
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });
}

function waitForImages(images) {
  const decoded = images.map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
  return Promise.race([
    Promise.all(decoded),
    new Promise((resolve) => setTimeout(resolve, IMAGE_WAIT_MS)),
  ]);
}

function projectReveals() {
  // Keep in sync with .project:nth-child(even): odd = media left, even = media right.
  // Mobile assets sit toward the center (text), so they always enter from that side.
  gsap.utils.toArray('[data-project-id]').forEach((section, index) => {
    const desktop = section.querySelector('[data-layer="desktop"]');
    const mobile = section.querySelector('[data-layer="mobile"]');
    const content = section.querySelector('.project__content');
    const mediaOnLeft = index % 2 === 0;
    // Content and mobile travel toward the center from the same side
    const fromCenter = mediaOnLeft ? 12 : -12;

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
    const layerIn = { duration: 1.6 };

    if (desktop) tl.from(desktop, { ...layerIn, xPercent: -fromCenter }, 0);
    if (mobile) {
      tl.from(mobile, { ...layerIn, xPercent: fromCenter }, 0);

      gsap.fromTo(
        mobile,
        { y: () => mobile.offsetHeight * 0.06 },
        {
          y: () => mobile.offsetHeight * -0.06,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }
    if (content) tl.from(content, { ...layerIn, xPercent: fromCenter }, 0);

    const layers = [desktop, mobile].filter(Boolean);
    const reveal = () => waitForImages(layers).then(() => tl.play());
    // onLeave covers loading the page already scrolled past this section
    ScrollTrigger.create({ trigger: section, start: 'top 70%', once: true, onEnter: reveal, onLeave: reveal });
  });
}

export function initMotion() {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', (context) => {
    projectReveals();
    heroScrollOut();

    waitForFonts().then(() => {
      context.add(() => heroIntro());
      endBoot();
    });
  });

  mm.add('(prefers-reduced-motion: reduce)', () => {
    endBoot();
  });

  let refreshFrame = 0;
  onLocaleChange(() => {
    cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
  });
}
