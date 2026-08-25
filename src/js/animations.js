import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileRevealMq = window.matchMedia('(max-width: 47.99rem)');

export function initAnimations() {
  if (reducedMotion) return;

  /* Hero visible (sin intro hide) mientras se trabaja el layout.
     Para reactivar: gsap.from([data-animate="hero"], { y, opacity: 0, ... }) */
  // const heroItems = gsap.utils.toArray('[data-animate="hero"]');
  // if (heroItems.length) {
  //   gsap.from(heroItems, {
  //     y: 36,
  //     opacity: 0,
  //     duration: 1,
  //     stagger: 0.12,
  //     ease: 'power3.out',
  //     delay: 0.1,
  //   });
  // }

  gsap.utils.toArray('[data-animate="section"]').forEach((el) => {
    gsap.from(el, {
      y: 40,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    });
  });
}

/**
 * Enter/leave de la grilla sincronizado con el panel snap.
 * Dirección del viaje:
 * - salir hacia abajo (Contacto) → cards se van hacia arriba
 * - salir hacia arriba (Hero) → cards se van hacia abajo
 * - entrar desde arriba/abajo → llegan desde el lado opuesto
 * Header de Trabajos: aparece (desde arriba) cuando las cards quedan fijas.
 */
export function initWorksReveal() {
  const header = document.querySelector('.works-header');

  const getCards = () =>
    gsap.utils
      .toArray('[data-work-item]')
      .filter((card) => !card.hasAttribute('data-carousel-clone'));

  const getClones = () =>
    gsap.utils.toArray('[data-work-item][data-carousel-clone]');

  const keepWorksVisible = () => {
    const cards = getCards();
    const clones = getClones();
    gsap.killTweensOf([...cards, ...clones, header].filter(Boolean));

    gsap.set(cards, { autoAlpha: 1, y: 0, clearProps: 'transform' });
    if (clones.length) gsap.set(clones, { autoAlpha: 1, y: 0 });
    cards.forEach((card) => card.classList.add('ready'));
    if (header) gsap.set(header, { autoAlpha: 1, y: 0 });
  };

  const applyInstant = (shouldShow) => {
    const cards = getCards();
    const clones = getClones();
    gsap.killTweensOf([...cards, ...clones, header].filter(Boolean));

    gsap.set(cards, {
      autoAlpha: shouldShow ? 1 : 0,
      y: 0,
      clearProps: 'transform',
    });
    if (clones.length) {
      gsap.set(clones, { autoAlpha: shouldShow ? 1 : 0, y: 0 });
    }
    cards.forEach((card) => card.classList.toggle('ready', shouldShow));
    if (header) gsap.set(header, { autoAlpha: shouldShow ? 1 : 0, y: 0 });
  };

  if (reducedMotion) {
    getCards().forEach((card) => card.classList.add('ready'));
    if (header) gsap.set(header, { autoAlpha: 1, y: 0 });
    return {
      sync(panelIndex, panels) {
        const worksIndex = panels.findIndex((panel) => panel.id === 'trabajos');
        if (worksIndex < 0) return;
        applyInstant(panelIndex === worksIndex);
      },
    };
  }

  const cards = getCards();
  if (!cards.length) {
    return { sync() {} };
  }

  const cloneCards = getClones;

  const syncClonesFromCards = () => {
    const clones = cloneCards();
    if (!clones.length || !cards.length) return;
    const sample = cards[0];
    const autoAlpha = gsap.getProperty(sample, 'autoAlpha');
    const y = gsap.getProperty(sample, 'y');
    gsap.set(clones, { autoAlpha, y });
  };

  const ENTER_DELAY = 0.38;
  const TRAVEL = 72;
  const HEADER_FROM_Y = -22;
  /** Arranca el header antes de que termine el stagger de cards */
  const HEADER_AFTER_CARDS_START = 0.52;

  const setReady = (on) => {
    cards.forEach((card) => card.classList.toggle('ready', on));
  };

  const showHeader = ({ instant = false } = {}) => {
    if (!header) return;
    gsap.killTweensOf(header);
    if (instant) {
      gsap.set(header, { autoAlpha: 1, y: 0 });
      return;
    }
    gsap.fromTo(
      header,
      { autoAlpha: 0, y: HEADER_FROM_Y },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.72,
        ease: 'power3.out',
        overwrite: 'auto',
      }
    );
  };

  const hideHeader = ({ instant = false } = {}) => {
    if (!header) return;
    gsap.killTweensOf(header);
    if (instant) {
      gsap.set(header, { autoAlpha: 0, y: HEADER_FROM_Y });
      return;
    }
    gsap.to(header, {
      autoAlpha: 0,
      y: HEADER_FROM_Y * 0.6,
      duration: 0.32,
      ease: 'power2.in',
      overwrite: 'auto',
    });
  };

  gsap.set(cards, { autoAlpha: 0, y: TRAVEL, force3D: true });
  syncClonesFromCards();
  if (header) gsap.set(header, { autoAlpha: 0, y: HEADER_FROM_Y });
  setReady(false);

  if (mobileRevealMq.matches) {
    keepWorksVisible();
  }

  let visible = false;
  let enterDelay = null;
  let headerDelay = null;

  const killEnterDelay = () => {
    if (enterDelay) {
      enterDelay.kill();
      enterDelay = null;
    }
  };

  const killHeaderDelay = () => {
    if (headerDelay) {
      headerDelay.kill();
      headerDelay = null;
    }
  };

  const killCardTweens = () => {
    gsap.killTweensOf(cards);
    gsap.killTweensOf(cloneCards());
  };

  return {
    /**
     * @param {number} panelIndex
     * @param {Element[]} panels
     * @param {{ instant?: boolean, fromIndex?: number }} [opts]
     */
    sync(panelIndex, panels, { instant = false, fromIndex = panelIndex } = {}) {
      const worksIndex = panels.findIndex((panel) => panel.id === 'trabajos');
      if (worksIndex < 0) return;

      const shouldShow = panelIndex === worksIndex;

      if (mobileRevealMq.matches) {
        keepWorksVisible();
        visible = shouldShow;
        return;
      }

      if (shouldShow === visible && !instant) return;

      killEnterDelay();
      killHeaderDelay();
      killCardTweens();
      if (header) gsap.killTweensOf(header);

      if (instant) {
        visible = shouldShow;
        gsap.set(cards, {
          autoAlpha: shouldShow ? 1 : 0,
          y: shouldShow ? 0 : TRAVEL,
        });
        syncClonesFromCards();
        setReady(shouldShow);
        if (shouldShow) showHeader({ instant: true });
        else hideHeader({ instant: true });
        return;
      }

      if (shouldShow) {
        // Entrar: vienen desde el lado por el que llegás
        const fromAbove = fromIndex < worksIndex;
        const startY = fromAbove ? TRAVEL : -TRAVEL;
        visible = true;
        setReady(false);
        hideHeader({ instant: true });

        gsap.set(cards, { autoAlpha: 0, y: startY });
        syncClonesFromCards();
        enterDelay = gsap.delayedCall(ENTER_DELAY, () => {
          enterDelay = null;
          const clones = cloneCards();
          gsap.to(cards, {
            autoAlpha: 1,
            y: 0,
            duration: 0.88,
            stagger: {
              each: 0.1,
              from: 'start',
              onComplete() {
                this.targets()[0]?.classList.add('ready');
              },
            },
            ease: 'power3.out',
            overwrite: 'auto',
          });
          if (clones.length) {
            gsap.to(clones, {
              autoAlpha: 1,
              y: 0,
              duration: 0.88,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          }

          headerDelay = gsap.delayedCall(HEADER_AFTER_CARDS_START, () => {
            headerDelay = null;
            showHeader();
          });
        });
      } else {
        // Salir: se van en el sentido del scroll
        const goingDown = panelIndex > worksIndex;
        const endY = goingDown ? -TRAVEL : TRAVEL;
        visible = false;
        setReady(false);
        hideHeader();

        const clones = cloneCards();
        gsap.to(cards, {
          autoAlpha: 0,
          y: endY,
          duration: 0.55,
          stagger: {
            each: 0.06,
            from: goingDown ? 'end' : 'start',
          },
          ease: 'power2.in',
          overwrite: 'auto',
        });
        if (clones.length) {
          gsap.to(clones, {
            autoAlpha: 0,
            y: endY,
            duration: 0.55,
            ease: 'power2.in',
            overwrite: 'auto',
          });
        }
      }
    },
  };
}
