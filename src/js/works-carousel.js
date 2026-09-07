import gsap from 'gsap';

const MOBILE_MQ = '(max-width: 767px)';
const SLIDE_RATIO = 0.7;
const GAP = 24;
const AXIS_LOCK = 8;
/** Distancia mínima para cambiar de card (= % del ancho del slide) */
const SWIPE_RATIO = 0.28;
const SWIPE_MIN_PX = 72;
/** Flick intencional (px/ms). Más alto = menos sensible */
const FLICK_VELOCITY = 0.85;
/** El flick solo cuenta si ya hubo un arrastre mínimo */
const FLICK_TRAVEL = 28;
const CLICK_SUPPRESS = 10;
const SNAP_DURATION = 0.55;
const EASE = 'power3.out';

/**
 * Carousel infinito de proyectos (solo mobile).
 * Peek ~15% a cada lado, swipe con eje bloqueado + flechas.
 */
export function initWorksCarousel() {
  const root = document.querySelector('[data-works-carousel]');
  const viewport = document.querySelector('[data-works-viewport]');
  const list = document.querySelector('[data-works]');
  const controls = document.querySelector('[data-works-controls]');
  const prevBtn = document.querySelector('[data-works-prev]');
  const nextBtn = document.querySelector('[data-works-next]');
  if (!root || !viewport || !list || !controls || !prevBtn || !nextBtn) return;

  const mq = window.matchMedia(MOBILE_MQ);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let active = false;
  let trackIndex = 1;
  let realCount = 0;
  let slideW = 0;
  let step = 0;
  let animating = false;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let originTrackX = 0;
  let axis = null;
  let dragging = false;
  let suppressClick = false;
  let lastDx = 0;
  let lastT = 0;
  let velocity = 0;
  const warmedMobileSrcs = new Set();

  const originals = () =>
    Array.from(list.children).filter((li) => !li.hasAttribute('data-carousel-clone'));

  const allItems = () => Array.from(list.children);

  /** Precarga thumbs mobile (lazy + peek no las alcanza a tiempo al hacer swipe). */
  const warmMobileThumb = (img) => {
    if (!img) return;
    const src = img.currentSrc || img.getAttribute('src');
    if (!src) return;

    img.loading = 'eager';
    img.fetchPriority = 'high';

    if (warmedMobileSrcs.has(src)) return;
    warmedMobileSrcs.add(src);

    const probe = new Image();
    probe.decoding = 'async';
    probe.src = src;
  };

  const warmAllMobileThumbs = () => {
    list.querySelectorAll('.work-card__thumb--mobile').forEach(warmMobileThumb);
  };

  const warmNearbyMobileThumbs = () => {
    if (!active) return;
    const items = allItems();
    [trackIndex - 1, trackIndex, trackIndex + 1].forEach((i) => {
      warmMobileThumb(items[i]?.querySelector('.work-card__thumb--mobile'));
    });
  };

  const syncActiveCard = () => {
    list.querySelectorAll('[data-work-item].is-carousel-active').forEach((card) => {
      card.classList.remove('is-carousel-active');
    });
    if (!active) return;

    const activeItem = allItems()[trackIndex];
    const card = activeItem?.querySelector('[data-work-item]');
    if (!card || card.hasAttribute('data-carousel-clone')) return;
    card.classList.add('is-carousel-active');
  };

  const xForIndex = (i) => {
    const peek = (viewport.clientWidth - slideW) / 2;
    return -i * step + peek;
  };

  const applySlideSizes = () => {
    slideW = viewport.clientWidth * SLIDE_RATIO;
    const styles = getComputedStyle(list);
    const gapRaw = parseFloat(styles.columnGap || styles.gap) || GAP;
    step = slideW + gapRaw;
    allItems().forEach((li) => {
      li.style.flex = `0 0 ${slideW}px`;
      li.style.width = `${slideW}px`;
    });
  };

  const setTrackX = (x, { animate = false, onComplete } = {}) => {
    gsap.killTweensOf(list);
    if (!animate || reducedMotion.matches) {
      gsap.set(list, { x });
      onComplete?.();
      return;
    }
    animating = true;
    gsap.to(list, {
      x,
      duration: SNAP_DURATION,
      ease: EASE,
      overwrite: true,
      onComplete: () => {
        animating = false;
        onComplete?.();
      },
    });
  };

  const normalizeIndex = () => {
    if (!realCount) return;
    if (trackIndex === 0) {
      trackIndex = realCount;
      gsap.set(list, { x: xForIndex(trackIndex) });
    } else if (trackIndex === realCount + 1) {
      trackIndex = 1;
      gsap.set(list, { x: xForIndex(trackIndex) });
    }
    syncActiveCard();
  };

  const goTo = (nextIndex, { animate = true } = {}) => {
    if (!active || realCount < 2) return;
    trackIndex = nextIndex;
    syncActiveCard();
    warmNearbyMobileThumbs();
    setTrackX(xForIndex(trackIndex), {
      animate,
      onComplete: () => {
        normalizeIndex();
        warmNearbyMobileThumbs();
      },
    });
  };

  const goBy = (dir) => {
    if (!active || animating || dragging) return;
    goTo(trackIndex + dir);
  };

  const buildClones = () => {
    clearClones();
    const items = originals();
    realCount = items.length;
    if (realCount < 2) return;

    const first = items[0];
    const last = items[realCount - 1];
    const head = last.cloneNode(true);
    const tail = first.cloneNode(true);

    [head, tail].forEach((clone) => {
      clone.setAttribute('data-carousel-clone', '');
      clone.setAttribute('aria-hidden', 'true');
      const card = clone.querySelector('[data-work-item]');
      if (card) {
        card.setAttribute('data-carousel-clone', '');
        card.setAttribute('tabindex', '-1');
      }
    });

    list.prepend(head);
    list.append(tail);
  };

  const clearClones = () => {
    list
      .querySelectorAll(':scope > li[data-carousel-clone]')
      .forEach((li) => li.remove());
  };

  const clearInlineSizes = () => {
    allItems().forEach((li) => {
      li.style.flex = '';
      li.style.width = '';
    });
    gsap.killTweensOf(list);
    gsap.set(list, { clearProps: 'x,transform' });

    const cards = list.querySelectorAll('[data-work-item]');
    gsap.killTweensOf(cards);
    gsap.set(cards, { clearProps: 'transform,opacity,visibility' });
  };

  const syncCloneVisibility = () => {
    const sample = list.querySelector(
      '[data-work-item]:not([data-carousel-clone])'
    );
    if (!sample) return;
    const autoAlpha = gsap.getProperty(sample, 'autoAlpha');
    const y = gsap.getProperty(sample, 'y');
    list
      .querySelectorAll('[data-work-item][data-carousel-clone]')
      .forEach((card) => {
        gsap.set(card, { autoAlpha, y });
      });
  };

  const clearWorksHeadChrome = () => {
    /* Desktop GSAP deja transform en .works-head; en mobile eso atrapa
       al Volver absolute y lo pega encima del título. */
    const head = document.querySelector('.works-head');
    const title = document.querySelector('.works-header__title');
    const back = document.querySelector('[data-works-back]');
    const targets = [head, title, back].filter(Boolean);
    if (!targets.length) return;
    gsap.killTweensOf(targets);
    gsap.set(targets, { clearProps: 'transform,opacity,visibility' });
  };

  const enable = () => {
    if (active) return;
    buildClones();
    realCount = originals().length;
    if (realCount < 2) {
      clearClones();
      return;
    }

    active = true;
    root.classList.add('is-carousel');
    controls.hidden = false;
    trackIndex = 1;
    applySlideSizes();
    syncCloneVisibility();
    gsap.set(list, { x: xForIndex(trackIndex) });
    clearWorksHeadChrome();
    warmAllMobileThumbs();
    warmNearbyMobileThumbs();
    syncActiveCard();
  };

  const disable = () => {
    if (!active) return;
    active = false;
    animating = false;
    dragging = false;
    axis = null;
    pointerId = null;
    root.classList.remove('is-carousel', 'is-dragging');
    controls.hidden = true;
    syncActiveCard();
    clearClones();
    clearInlineSizes();
  };

  const refresh = () => {
    if (!mq.matches) {
      disable();
      return;
    }
    if (!active) {
      enable();
      return;
    }
    applySlideSizes();
    gsap.set(list, { x: xForIndex(trackIndex) });
    warmNearbyMobileThumbs();
    syncActiveCard();
  };

  const onPointerDown = (event) => {
    if (!active || animating || event.button > 0) return;
    if (event.target.closest('.works-carousel__btn')) return;

    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    originTrackX = gsap.getProperty(list, 'x') || 0;
    axis = null;
    dragging = false;
    suppressClick = false;
    lastDx = 0;
    lastT = performance.now();
    velocity = 0;
  };

  const onPointerMove = (event) => {
    if (!active || pointerId !== event.pointerId) return;

    const dx = event.clientX - startX;
    const dy = event.clientY - startY;

    if (axis === null) {
      if (Math.abs(dx) < AXIS_LOCK && Math.abs(dy) < AXIS_LOCK) return;
      axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (axis === 'y') {
        pointerId = null;
        return;
      }
      dragging = true;
      root.classList.add('is-dragging');
      gsap.killTweensOf(list);
      viewport.setPointerCapture?.(pointerId);
    }

    if (axis !== 'x') return;

    event.preventDefault();
    const now = performance.now();
    const dt = Math.max(now - lastT, 1);
    velocity = (dx - lastDx) / dt;
    lastDx = dx;
    lastT = now;

    if (Math.abs(dx) > CLICK_SUPPRESS) suppressClick = true;
    gsap.set(list, { x: originTrackX + dx });
  };

  const onPointerUp = (event) => {
    if (!active || pointerId !== event.pointerId) return;

    const wasDragging = dragging && axis === 'x';
    const dx = event.clientX - startX;

    try {
      viewport.releasePointerCapture?.(pointerId);
    } catch {
      /* ignore */
    }

    pointerId = null;
    dragging = false;
    root.classList.remove('is-dragging');

    if (!wasDragging) {
      axis = null;
      return;
    }

    axis = null;
    const flick = velocity * 1000;
    const commitDistance = Math.max(slideW * SWIPE_RATIO, SWIPE_MIN_PX);
    const flicked =
      Math.abs(dx) >= FLICK_TRAVEL && Math.abs(flick) >= FLICK_VELOCITY;

    let next = trackIndex;

    if (dx <= -commitDistance || (flicked && flick < 0 && dx < 0)) {
      next = trackIndex + 1;
    } else if (dx >= commitDistance || (flicked && flick > 0 && dx > 0)) {
      next = trackIndex - 1;
    }
    // Si no hubo compromiso: vuelve a la card actual

    next = Math.max(0, Math.min(realCount + 1, next));
    goTo(next);
  };

  const onClickCapture = (event) => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick = false;
  };

  prevBtn.addEventListener('click', () => goBy(-1));
  nextBtn.addEventListener('click', () => goBy(1));

  viewport.addEventListener('pointerdown', onPointerDown);
  viewport.addEventListener('pointermove', onPointerMove, { passive: false });
  viewport.addEventListener('pointerup', onPointerUp);
  viewport.addEventListener('pointercancel', onPointerUp);
  list.addEventListener('click', onClickCapture, true);

  const onMqChange = () => refresh();
  mq.addEventListener('change', onMqChange);

  let resizeTimer = null;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(refresh, 80);
  };
  window.addEventListener('resize', onResize);

  document.addEventListener('portfolio:locale', () => refresh());

  refresh();
}
