import gsap from 'gsap';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SLIDE_DURATION = 0.85;
const FADE_DURATION = 0.45;
const EASE = 'power3.inOut';
/** Misma distancia que veníamos usando (130% del alto del copy) */
const SLIDE_FACTOR = 1.3;
/** CTA: más cerca del origen en desktop ancho */
const CTA_Y_WIDE = 336;
const wideMq = window.matchMedia('(min-width: 1200px)');

/**
 * Toggle Sobre mí:
 * 1) panel-inner sube; hero-cta baja (en paralelo)
 * 2) al completar → fadeIn de la sección about
 * Cierre: fadeOut primero, luego ambos vuelven.
 */
export function initAboutToggle() {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const inner = document.querySelector('[data-hero-inner]');
  const copy = document.querySelector('[data-hero-copy]');
  const cta = document.querySelector('[data-hero-cta]');
  const about = document.querySelector('[data-hero-about]');
  const toggle = hero.querySelector('[data-about-toggle]');
  if (!inner || !copy || !cta || !about || !toggle) return;

  let open = false;
  let animating = false;
  let tween = null;

  gsap.set(about, { autoAlpha: 0 });

  const slideDistance = () => copy.offsetHeight * SLIDE_FACTOR;

  /* CTA dentro de panel-inner: +2*dist cancela el padre y baja lo mismo.
     En ≥1200px usamos un offset fijo más corto (más cerca del origen). */
  const ctaDistance = (dist) => (wideMq.matches ? CTA_Y_WIDE : dist * 2);

  const setOpenState = (next) => {
    open = next;
    hero.classList.toggle('is-about-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    about.setAttribute('aria-hidden', open ? 'false' : 'true');
  };

  const killActive = () => {
    if (tween) {
      tween.kill();
      tween = null;
    }
    animating = false;
  };

  const openAbout = () => {
    killActive();
    animating = true;
    setOpenState(true);

    const dist = slideDistance();
    const ctaY = ctaDistance(dist);

    if (reducedMotion) {
      gsap.set(inner, { y: -dist });
      gsap.set(cta, { y: ctaY });
      gsap.set(about, { autoAlpha: 1 });
      animating = false;
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: EASE },
      onComplete: () => {
        animating = false;
        tween = null;
      },
    });

    tl.to(
      inner,
      {
        y: -dist,
        duration: SLIDE_DURATION,
        overwrite: 'auto',
      },
      0
    )
      .to(
        cta,
        {
          y: ctaY,
          duration: SLIDE_DURATION,
          overwrite: 'auto',
        },
        0
      )
      .to(
        about,
        {
          autoAlpha: 1,
          duration: FADE_DURATION,
          ease: 'power2.out',
        },
        '>'
      );

    tween = tl;
  };

  const closeAbout = () => {
    killActive();
    animating = true;

    if (reducedMotion) {
      gsap.set(about, { autoAlpha: 0 });
      gsap.set(inner, { y: 0 });
      gsap.set(cta, { y: 0 });
      setOpenState(false);
      animating = false;
      return;
    }

    const tl = gsap.timeline({
      defaults: { ease: EASE },
      onComplete: () => {
        setOpenState(false);
        animating = false;
        tween = null;
      },
    });

    tl.to(about, {
      autoAlpha: 0,
      duration: FADE_DURATION,
      ease: 'power2.in',
    })
      .to(
        inner,
        {
          y: 0,
          duration: SLIDE_DURATION,
          overwrite: 'auto',
        },
        '>'
      )
      .to(
        cta,
        {
          y: 0,
          duration: SLIDE_DURATION,
          overwrite: 'auto',
        },
        '<'
      );

    tween = tl;
  };

  toggle.addEventListener('click', () => {
    if (animating) return;
    if (open) closeAbout();
    else openAbout();
  });
}
