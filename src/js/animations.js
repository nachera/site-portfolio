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
  const TRAVEL = 72;
  const REVEAL_EASE = 'ease.inOut';
  const ENABLE_WORKS_LEAVE_REVERSE = false;
  const mobileRevealMq = window.matchMedia('(max-width: 767px)');

  const revealTiming = () => {
    if (mobileRevealMq.matches) {
      return {
        enterDelay: 0.38,
        cardDuration: 0.88,
        cardStagger: 0.1,
        headerDuration: 0.72,
        headerAfterCardsStart: 0.52,
        panelScroll: 0.8,
      };
    }
    return {
      enterDelay: 0.3,
      cardDuration: 0.69,
      cardStagger: 0.079,
      headerDuration: 0.57,
      headerAfterCardsStart: 0.41,
      panelScroll: 0.75,
    };
  };

  const panelScrollDuration = () => revealTiming().panelScroll;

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
    const {
      enterDelay,
      cardDuration,
      cardStagger: baseStagger,
      headerDuration,
      headerAfterCardsStart,
    } = revealTiming();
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

    const cardStagger = carousel ? baseStagger * 0.45 : baseStagger;

    tl.fromTo(
      cards,
      { autoAlpha: 0, y: travelY },
      {
        autoAlpha: 1,
        y: 0,
        duration: cardDuration,
        stagger: {
          each: cardStagger,
          from: 'start',
          onComplete() {
            this.targets()[0]?.classList.add('ready');
          },
        },
        immediateRender: false,
      },
      enterDelay
    );

    if (clones.length) {
      tl.fromTo(
        clones,
        { autoAlpha: 0, y: travelY },
        {
          autoAlpha: 1,
          y: 0,
          duration: cardDuration,
          immediateRender: false,
        },
        enterDelay
      );
    }

    const headerAt = enterDelay + headerAfterCardsStart;

    if (carousel && headerTitle && backBtn) {
      if (header) gsap.set(header, { clearProps: 'opacity,visibility,transform' });
      tl.fromTo(
        headerTitle,
        { autoAlpha: 0, y: HEADER_FROM_Y },
        {
          autoAlpha: 1,
          y: 0,
          duration: headerDuration,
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
          duration: headerDuration,
          immediateRender: false,
          ease: 'none',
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
          duration: headerDuration,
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
    
    sync(panelIndex, panels, { instant = false, fromIndex = panelIndex } = {}) {
      const worksIndex = panels.findIndex((panel) => panel.id === 'trabajos');
      if (worksIndex < 0) return;

      const shouldShow = panelIndex === worksIndex;

      if (shouldShow === visible && !instant) return;

      if (instant) {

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


        if (
          revealTl &&
          revealTravelY === travelY &&
          revealWasCarousel === isCarouselLayout()
        ) {
          revealTl.timeScale(1).reversed(false).play();
          return;
        }


        ensureRevealTimeline(travelY).timeScale(1).play();
        return;
      }


      visible = false;

      if (!ENABLE_WORKS_LEAVE_REVERSE) {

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


      if (!revealTl) {

        seatRevealTimeline(panelIndex > worksIndex ? -TRAVEL : TRAVEL);
      }

      const dur = Math.max(revealTl.duration(), 0.01);
      revealTl.timeScale(dur / panelScrollDuration()).reverse();
    },
  };
}
