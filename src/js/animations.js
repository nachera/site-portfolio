import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initAnimations() {
  runPageIntro();

  if (reducedMotion) return;

  gsap.utils.toArray('[data-animate="section"]').forEach((el) => {
    gsap.from(el, {
      y: 40,
      opacity: 0,
      duration: 0.95,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    });
  });
}

/** Soft page reveal + hero stagger on first load. */
function runPageIntro() {
  const root = document.documentElement;
  const revealEls = gsap.utils.toArray('.site-reveal');
  const heroItems = gsap.utils.toArray('[data-animate="hero"]');

  const finishBoot = () => {
    root.classList.remove('is-booting');
    root.classList.add('is-ready');
  };

  if (reducedMotion) {
    finishBoot();
    gsap.set([...revealEls, ...heroItems], { clearProps: 'opacity,visibility,transform' });
    return;
  }

  // Clear CSS boot transforms so GSAP owns the motion
  gsap.set(revealEls, { autoAlpha: 0 });
  gsap.set(heroItems, { autoAlpha: 0, y: 28 });
  finishBoot();

  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
  });

  tl.to(
    revealEls,
    {
      autoAlpha: 1,
      duration: 0.5,
    },
    0
  );

  if (heroItems.length) {
    tl.to(
      heroItems,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.11,
      },
      0.08
    );
  }
}

/**
 * Enter/leave de la grilla sincronizado con el panel snap.
 * Una sola timeline: play() al entrar, reverse() al salir (espejo profesional).
 * Dirección del viaje:
 * - entrar desde Hero → cards desde abajo
 * - salir hacia Hero → reverse hacia abajo
 * Header: entra con offset sobre el stagger de cards.
 */
export function initWorksReveal() {
  const header = document.querySelector('.works-head') || document.querySelector('.works-header');
  const headerTitle = document.querySelector('.works-header__title');
  const backBtn = document.querySelector('[data-works-back]');

  const getCards = () =>
    gsap.utils
      .toArray('[data-work-item]')
      .filter((card) => !card.hasAttribute('data-carousel-clone'));

  const getClones = () =>
    gsap.utils.toArray('[data-work-item][data-carousel-clone]');

  const isCarouselLayout = () =>
    Boolean(document.querySelector('.works-carousel.is-carousel'));

  const HEADER_FROM_Y = -22;
  const ENTER_DELAY = 0.38;
  const TRAVEL = 72;
  const CARD_DURATION = 0.88;
  const CARD_STAGGER = 0.1;
  const HEADER_DURATION = 0.72;
  /** Header arranca antes de que termine el stagger de cards */
  const HEADER_AFTER_CARDS_START = 0.52;
  /** Match panels.js scroll duration so leave reverse is visible in-flight */
  const panelScrollDuration = () =>
    window.matchMedia('(max-width: 767px)').matches ? 0.8 : 0.95;
  const REVEAL_EASE = 'ease.inOut';
  /** false = al salir quedan visibles/quietas; al re-entrar desde inicio se re-animan */
  const ENABLE_WORKS_LEAVE_REVERSE = false;

  const headerParts = () => [headerTitle, backBtn].filter(Boolean);

  const killLooseHeaderTweens = () => {
    gsap.killTweensOf([header, ...headerParts()].filter(Boolean));
  };

  const setHeaderVisible = (shouldShow, { carousel = isCarouselLayout() } = {}) => {
    if (carousel && headerTitle && backBtn) {
      gsap.set(headerTitle, {
        autoAlpha: shouldShow ? 1 : 0,
        y: shouldShow ? 0 : HEADER_FROM_Y,
      });
      gsap.set(backBtn, {
        autoAlpha: shouldShow ? 1 : 0,
        y: 0,
      });
      if (header) gsap.set(header, { clearProps: 'opacity,visibility,transform' });
      return;
    }
    if (header) {
      gsap.set(header, {
        autoAlpha: shouldShow ? 1 : 0,
        y: shouldShow ? 0 : HEADER_FROM_Y,
      });
    }
    if (headerTitle) {
      gsap.set(headerTitle, {
        autoAlpha: shouldShow ? 1 : 0,
        y: shouldShow ? 0 : HEADER_FROM_Y,
      });
    }
    if (backBtn) {
      gsap.set(backBtn, {
        autoAlpha: shouldShow ? 1 : 0,
        y: 0,
      });
    }
  };

  const applyInstant = (shouldShow) => {
    const cards = getCards();
    const clones = getClones();
    killLooseHeaderTweens();
    gsap.killTweensOf([...cards, ...clones].filter(Boolean));

    gsap.set(cards, {
      autoAlpha: shouldShow ? 1 : 0,
      y: 0,
      clearProps: 'transform',
    });
    if (clones.length) {
      gsap.set(clones, { autoAlpha: shouldShow ? 1 : 0, y: 0 });
    }
    cards.forEach((card) => card.classList.toggle('ready', shouldShow));
    setHeaderVisible(shouldShow);
  };

  if (reducedMotion) {
    getCards().forEach((card) => card.classList.add('ready'));
    setHeaderVisible(true);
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
    return { sync() { } };
  }

  const syncClonesFromCards = () => {
    const clones = getClones();
    if (!clones.length || !cards.length) return;
    const sample = cards[0];
    gsap.set(clones, {
      autoAlpha: gsap.getProperty(sample, 'autoAlpha'),
      y: gsap.getProperty(sample, 'y'),
    });
  };

  const setReady = (on) => {
    cards.forEach((card) => card.classList.toggle('ready', on));
  };

  let revealTl = null;
  let revealTravelY = TRAVEL;
  let revealWasCarousel = false;
  let visible = false;

  const killRevealTl = () => {
    if (!revealTl) return;
    revealTl.kill();
    revealTl = null;
  };

  const buildRevealTimeline = (travelY) => {
    const clones = getClones();
    const carousel = isCarouselLayout();
    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: REVEAL_EASE },
      onComplete() {
        setReady(true);
      },
      onReverseComplete() {
        setReady(false);
      },
    });

    // fromTo so reverse always has explicit endpoints (not lazy-recorded `to` starts)
    // Mobile carousel: less stagger so the peek doesn't "pop" card-by-card
    const cardStagger = carousel ? CARD_STAGGER * 0.45 : CARD_STAGGER;

    tl.fromTo(
      cards,
      { autoAlpha: 0, y: travelY },
      {
        autoAlpha: 1,
        y: 0,
        duration: CARD_DURATION,
        stagger: {
          each: cardStagger,
          from: 'start',
          onComplete() {
            this.targets()[0]?.classList.add('ready');
          },
        },
        immediateRender: false,
      },
      ENTER_DELAY
    );

    if (clones.length) {
      tl.fromTo(
        clones,
        { autoAlpha: 0, y: travelY },
        {
          autoAlpha: 1,
          y: 0,
          duration: CARD_DURATION,
          immediateRender: false,
        },
        ENTER_DELAY
      );
    }

    const headerAt = ENTER_DELAY + HEADER_AFTER_CARDS_START;

    if (carousel && headerTitle && backBtn) {
      if (header) gsap.set(header, { clearProps: 'opacity,visibility,transform' });
      tl.fromTo(
        headerTitle,
        { autoAlpha: 0, y: HEADER_FROM_Y },
        {
          autoAlpha: 1,
          y: 0,
          duration: HEADER_DURATION,
          immediateRender: false,
        },
        headerAt
      );
      tl.fromTo(
        backBtn,
        { autoAlpha: 0, y: 0 },
        {
          autoAlpha: 1,
          y: 0,
          duration: HEADER_DURATION,
          immediateRender: false,
          ease: REVEAL_EASE,
        },
        headerAt
      );
    } else if (header) {
      if (headerTitle) gsap.set(headerTitle, { clearProps: 'opacity,visibility,transform' });
      if (backBtn) gsap.set(backBtn, { clearProps: 'opacity,visibility,transform' });
      tl.fromTo(
        header,
        { autoAlpha: 0, y: HEADER_FROM_Y },
        {
          autoAlpha: 1,
          y: 0,
          duration: HEADER_DURATION,
          immediateRender: false,
        },
        headerAt
      );
    }

    return tl;
  };

  const ensureRevealTimeline = (travelY) => {
    const carousel = isCarouselLayout();
    if (revealTl && revealTravelY === travelY && revealWasCarousel === carousel) {
      return revealTl;
    }
    killRevealTl();
    revealTravelY = travelY;
    revealWasCarousel = carousel;
    gsap.set(cards, { autoAlpha: 0, y: travelY, force3D: true });
    syncClonesFromCards();
    setHeaderVisible(false);
    setReady(false);
    revealTl = buildRevealTimeline(travelY);
    return revealTl;
  };

  /** Seat timeline at completed enter (for cold start on #trabajos). */
  const seatRevealTimeline = (travelY = TRAVEL) => {
    killRevealTl();
    revealTravelY = travelY;
    revealWasCarousel = isCarouselLayout();
    revealTl = buildRevealTimeline(travelY);
    revealTl.progress(1).pause();
    setReady(true);
    return revealTl;
  };

  gsap.set(cards, { autoAlpha: 0, y: TRAVEL, force3D: true });
  syncClonesFromCards();
  setHeaderVisible(false, { carousel: isCarouselLayout() });
  if (headerTitle && backBtn) {
    gsap.set(headerTitle, { autoAlpha: 0, y: HEADER_FROM_Y });
    gsap.set(backBtn, { autoAlpha: 0, y: 0 });
  }
  setReady(false);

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

      if (instant) {
        // Mode switch / resize: no rebuild si el estado visual ya coincide
        if (shouldShow === visible) {
          if (
            shouldShow &&
            revealTl &&
            !revealTl.isActive() &&
            revealTl.progress() === 1
          ) {
            setReady(true);
            return;
          }
          if (!shouldShow && (!revealTl || revealTl.progress() === 0)) {
            return;
          }
        }

        visible = shouldShow;
        if (shouldShow) {
          // Cold start on #trabajos: show final state + timeline ready to reverse
          seatRevealTimeline(TRAVEL);
        } else {
          killRevealTl();
          gsap.set(cards, { autoAlpha: 0, y: TRAVEL, force3D: true });
          syncClonesFromCards();
          setHeaderVisible(false);
          setReady(false);
        }
        return;
      }

      const fromAbove = fromIndex < worksIndex;
      const travelY = fromAbove ? TRAVEL : -TRAVEL;

      if (shouldShow) {
        visible = true;
        setReady(false);

        // Same direction timeline still running/reversed → resume forward
        if (
          revealTl &&
          revealTravelY === travelY &&
          revealWasCarousel === isCarouselLayout()
        ) {
          revealTl.timeScale(1).reversed(false).play();
          return;
        }

        // Direction changed, layout changed, or first enter → rebuild, then play
        ensureRevealTimeline(travelY).timeScale(1).play();
        return;
      }

      // Leave
      visible = false;

      if (!ENABLE_WORKS_LEAVE_REVERSE) {
        // Congelar en estado final visible (sin ocultar); al re-entrar se re-anima.
        if (revealTl) {
          revealTl.progress(1).pause();
        }
        gsap.set(cards, { autoAlpha: 1, y: 0 });
        syncClonesFromCards();
        setHeaderVisible(true);
        setReady(true);
        killRevealTl();
        return;
      }

      setReady(false);

      // Reverse the enter timeline (true mirror, including stagger).
      // Speed-match panel scroll so the exit stays on-screen during the transition.
      if (!revealTl) {
        // Should be rare after seatRevealTimeline; keep a safe reverse path
        seatRevealTimeline(panelIndex > worksIndex ? -TRAVEL : TRAVEL);
      }

      const dur = Math.max(revealTl.duration(), 0.01);
      revealTl.timeScale(dur / panelScrollDuration()).reverse();
    },
  };
}
