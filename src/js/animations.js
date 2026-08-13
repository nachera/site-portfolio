import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
 */
export function initWorksReveal() {
  if (reducedMotion) {
    return { sync() {} };
  }

  const cards = gsap.utils.toArray('[data-work-item]');
  if (!cards.length) {
    return { sync() {} };
  }

  const ENTER_DELAY = 0.38;
  const TRAVEL = 72;

  gsap.set(cards, { autoAlpha: 0, y: TRAVEL, force3D: true });

  let visible = false;
  let enterDelay = null;

  const killEnterDelay = () => {
    if (enterDelay) {
      enterDelay.kill();
      enterDelay = null;
    }
  };

  const killCardTweens = () => {
    gsap.killTweensOf(cards);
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
      if (shouldShow === visible && !instant) return;

      killEnterDelay();
      killCardTweens();

      if (instant) {
        visible = shouldShow;
        gsap.set(cards, {
          autoAlpha: shouldShow ? 1 : 0,
          y: shouldShow ? 0 : TRAVEL,
        });
        return;
      }

      if (shouldShow) {
        // Entrar: vienen desde el lado por el que llegás
        const fromAbove = fromIndex < worksIndex;
        const startY = fromAbove ? TRAVEL : -TRAVEL;
        visible = true;

        gsap.set(cards, { autoAlpha: 0, y: startY });
        enterDelay = gsap.delayedCall(ENTER_DELAY, () => {
          enterDelay = null;
          gsap.to(cards, {
            autoAlpha: 1,
            y: 0,
            duration: 0.88,
            stagger: { each: 0.1, from: 'start' },
            ease: 'power3.out',
            overwrite: 'auto',
          });
        });
      } else {
        // Salir: se van en el sentido del scroll
        const goingDown = panelIndex > worksIndex;
        const endY = goingDown ? -TRAVEL : TRAVEL;
        visible = false;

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
      }
    },
  };
}
