import gsap from 'gsap';
import { FALLBACK_MODAL_GRADIENT } from '../data/projects.js';
import { localized, t, tf } from '../i18n/index.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const FALLBACK_GALLERY = ['/projects/mac.webp', '/projects/iphone.webp'];
const SLIDE_DURATION = 0.55;
const GHOST_DURATION = 0.4;
const VIEWPORT_SWAP = 0.5;

const USE_GHOST = false;
const MODAL_DURATION = 0.5;
const NARROW_MQ = '(max-width: 580px)';
const SLIDE_SWIPE_AXIS_LOCK = 8;
const SLIDE_SWIPE_MIN_PX = 52;

function waitStableLayout() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(resolve);
    });
  });
}

const warmedGallerySrcs = new Set();

function warmImage(src) {
  if (!src || warmedGallerySrcs.has(src)) return;
  warmedGallerySrcs.add(src);
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
}

function warmProjectLeadImages(project) {
  if (!project) return;
  if (Array.isArray(project.gallery) && project.gallery[0]) {
    warmImage(project.gallery[0]);
  }
  if (Array.isArray(project.galleryMobile) && project.galleryMobile[0]) {
    warmImage(project.galleryMobile[0]);
  }
}

function warmAllProjectLeadImages(projects) {
  if (!Array.isArray(projects)) return;
  projects.forEach(warmProjectLeadImages);
}

function preloadGallery(urls) {
  if (!Array.isArray(urls)) return;
  urls.forEach(warmImage);
}

function whenImageReady(img) {
  return new Promise((resolve) => {
    if (!img) {
      resolve();
      return;
    }

    const finish = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(resolve).catch(resolve);
        return;
      }
      resolve();
    };

    if (img.complete && img.naturalWidth > 0) {
      finish();
      return;
    }

    img.addEventListener('load', finish, { once: true });
    img.addEventListener('error', () => resolve(), { once: true });
  });
}

function revealSlideImage(img) {
  return whenImageReady(img).then(() => {
    img?.classList.add('is-ready');
  });
}

function scheduleIdle(callback) {
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => callback(), { timeout: 1800 });
    return;
  }
  window.setTimeout(callback, 700);
}

function measureRectInStage(rect, stageRect) {
  return {
    width: rect.width,
    height: rect.height,
    centerX: rect.left + rect.width / 2 - stageRect.left,
    centerY: rect.top + rect.height / 2 - stageRect.top,
  };
}

function setSwapLayer(el, layout, extra = {}) {
  gsap.set(el, {
    left: layout.centerX,
    top: layout.centerY,
    xPercent: -50,
    yPercent: -50,
    width: layout.width,
    height: layout.height,
    margin: 0,
    transformPerspective: 1100,
    transformOrigin: '50% 50%',
    ...extra,
  });
}


export function initProjectModal({ projects, panelNav } = {}) {
  const list = document.querySelector('[data-works]');
  const modal = document.querySelector('[data-project-modal]');
  if (!list || !modal || !projects?.length) return;

  const backdrop = modal.querySelector('[data-modal-backdrop]');
  const panel = modal.querySelector('[data-modal-panel]');
  const visualEl = modal.querySelector('[data-modal-visual]');
  const sliderEl = modal.querySelector('[data-modal-slider]');
  const slidesRoot = modal.querySelector('[data-modal-slides]');
  const loaderEl = modal.querySelector('[data-modal-loader]');
  const bulletsRoot = modal.querySelector('[data-modal-bullets]');
  const prevBtn = modal.querySelector('[data-modal-prev]');
  const nextBtn = modal.querySelector('[data-modal-next]');
  const titleEl = modal.querySelector('[data-modal-title]');
  const metaEl = modal.querySelector('[data-modal-meta]');
  const summaryEl = modal.querySelector('[data-modal-summary]');
  const linkEl = modal.querySelector('[data-modal-link]');
  const closeBtn = modal.querySelector('[data-modal-close]');
  const bodyEl = modal.querySelector('[data-modal-body]');
  const viewportEl = modal.querySelector('[data-modal-viewport]');
  const viewportSwitch = modal.querySelector('[data-viewport-switch]');
  const viewportThumb = modal.querySelector('[data-viewport-thumb]');
  const viewportBtns = modal.querySelectorAll('[data-viewport]');

  const byId = Object.fromEntries(projects.map((p) => [p.id, p]));

  let activeCard = null;
  let activeProject = null;
  let isOpen = false;
  let animating = false;
  let lastFocus = null;
  let ghostEl = null;

  let slideIndex = 0;
  let slides = [];
  let sliding = false;
  let slideTween = null;
  let viewportMode = 'desktop';
  let switchingViewport = false;
  let viewportTween = null;
  let swapEl = null;
  let loaderTimer = null;
  let loaderToken = 0;

  const narrowMq = window.matchMedia(NARROW_MQ);
  let slideSwipePointerId = null;
  let slideSwipeStartX = 0;
  let slideSwipeStartY = 0;
  let slideSwipeAxis = null;

  list.addEventListener('click', (event) => {
    const card = event.target.closest('[data-work-item]');
    if (!card || animating) return;
    if (card.hasAttribute('data-carousel-clone')) return;

    const carousel = document.querySelector('[data-works-carousel]');
    if (
      carousel?.classList.contains('is-carousel') &&
      !card.classList.contains('is-carousel-active')
    ) {
      return;
    }

    event.preventDefault();
    openFromCard(card);
  });

  list.addEventListener(
    'pointerenter',
    (event) => {
      const card = event.target.closest('[data-work-item]');
      if (!card || card.hasAttribute('data-carousel-clone')) return;
      warmProjectLeadImages(byId[card.dataset.projectId]);
    },
    true
  );

  list.addEventListener(
    'focusin',
    (event) => {
      const card = event.target.closest('[data-work-item]');
      if (!card || card.hasAttribute('data-carousel-clone')) return;
      warmProjectLeadImages(byId[card.dataset.projectId]);
    },
    true
  );

  const worksPanel = document.getElementById('trabajos');
  if (worksPanel) {
    const warmWhenWorksVisible = () => {
      warmAllProjectLeadImages(projects);
    };

    if (worksPanel.hasAttribute('data-panel-active')) {
      scheduleIdle(warmWhenWorksVisible);
    }

    const worksIo = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        scheduleIdle(warmWhenWorksVisible);
        worksIo.disconnect();
      },
      { threshold: 0.2 }
    );
    worksIo.observe(worksPanel);
  }

  scheduleIdle(() => warmAllProjectLeadImages(projects));

  closeBtn?.addEventListener('click', () => close());
  backdrop?.addEventListener('click', () => close());
  prevBtn?.addEventListener('click', (event) => {
    event.stopPropagation();
    goToSlide(slideIndex - 1);
  });
  nextBtn?.addEventListener('click', (event) => {
    event.stopPropagation();
    goToSlide(slideIndex + 1);
  });
  bulletsRoot?.addEventListener('click', (event) => {
    const bullet = event.target.closest('[data-bullet-index]');
    if (!bullet) return;
    event.stopPropagation();
    goToSlide(Number(bullet.dataset.bulletIndex));
  });

  viewportBtns.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      const mode = btn.dataset.viewport;
      if (mode === 'desktop' || mode === 'mobile') {
        setViewportMode(mode);
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToSlide(slideIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToSlide(slideIndex + 1);
    }
  });

  function canSwipeSlides() {
    return (
      narrowMq.matches &&
      isOpen &&
      !animating &&
      !switchingViewport &&
      !sliding &&
      slides.length > 1 &&
      !sliderEl?.hasAttribute('data-single')
    );
  }

  function onSlideSwipeDown(event) {
    if (!canSwipeSlides() || event.button > 0) return;
    if (event.target.closest('.project-modal__bullet')) return;

    slideSwipePointerId = event.pointerId;
    slideSwipeStartX = event.clientX;
    slideSwipeStartY = event.clientY;
    slideSwipeAxis = null;
  }

  function onSlideSwipeMove(event) {
    if (slideSwipePointerId !== event.pointerId || !canSwipeSlides()) return;

    const dx = event.clientX - slideSwipeStartX;
    const dy = event.clientY - slideSwipeStartY;

    if (slideSwipeAxis === null) {
      if (
        Math.abs(dx) < SLIDE_SWIPE_AXIS_LOCK &&
        Math.abs(dy) < SLIDE_SWIPE_AXIS_LOCK
      ) {
        return;
      }
      slideSwipeAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (slideSwipeAxis === 'y') {
        slideSwipePointerId = null;
        return;
      }
      sliderEl?.classList.add('is-swipe-dragging');
      sliderEl?.setPointerCapture?.(slideSwipePointerId);
    }

    if (slideSwipeAxis === 'x') event.preventDefault();
  }

  function onSlideSwipeUp(event) {
    if (slideSwipePointerId !== event.pointerId) return;

    const dx = event.clientX - slideSwipeStartX;

    try {
      sliderEl?.releasePointerCapture?.(slideSwipePointerId);
    } catch {
      
    }

    const wasHorizontal = slideSwipeAxis === 'x';
    slideSwipePointerId = null;
    slideSwipeAxis = null;
    sliderEl?.classList.remove('is-swipe-dragging');

    if (!wasHorizontal || !canSwipeSlides()) return;
    if (Math.abs(dx) < SLIDE_SWIPE_MIN_PX) return;

    if (dx < 0) goToSlide(slideIndex + 1);
    else goToSlide(slideIndex - 1);
  }

  sliderEl?.addEventListener('pointerdown', onSlideSwipeDown);
  sliderEl?.addEventListener('pointermove', onSlideSwipeMove, { passive: false });
  sliderEl?.addEventListener('pointerup', onSlideSwipeUp);
  sliderEl?.addEventListener('pointercancel', onSlideSwipeUp);

  function openFromCard(card) {
    const project = byId[card.dataset.projectId];
    if (!project || isOpen || animating) return;

    warmProjectLeadImages(project);
    if (Array.isArray(project.gallery)) preloadGallery(project.gallery);
    if (Array.isArray(project.galleryMobile)) {
      preloadGallery(project.galleryMobile);
    }

    lastFocus = document.activeElement;
    activeCard = card;
    animating = true;
    isOpen = true;
    panelNav?.lock?.();

    populate(project);

    modal.hidden = false;
    document.documentElement.classList.add('modal-open');
    modal.classList.add('is-open');
    if (window.scrollX) {
      window.scrollTo(0, window.scrollY);
    }
    panel.classList.remove('is-scrollable');
    panel.setAttribute('aria-hidden', 'false');

    void panel.offsetWidth;
    syncViewportThumb(viewportMode, true);

    const finishOpen = () => {
      destroyGhost();
      gsap.set(panel, { autoAlpha: 1, y: 0, scale: 1, clearProps: 'opacity,visibility,transform' });
      gsap.set(visualEl, { opacity: 1, scale: 1, clearProps: 'transform' });
      gsap.set(bodyEl, { opacity: 1, y: 0, clearProps: 'transform' });
      gsap.set([closeBtn, prevBtn, nextBtn].filter(Boolean), { opacity: 1 });

      if (bodyEl.scrollHeight > bodyEl.clientHeight + 1) {
        bodyEl.classList.add('is-scrollable');
      }

      closeBtn?.focus({ preventScroll: true });
      animating = false;
    };

    if (!USE_GHOST) {
      openPlain(finishOpen);
      return;
    }

    openWithGhost(card, finishOpen);
  }

  function openPlain(finishOpen) {
    gsap.set(panel, {
      autoAlpha: 0,
      y: 28,
      scale: 0.97,
      transformOrigin: '50% 50%',
    });

    if (reducedMotion) {
      gsap.set(backdrop, { opacity: 1 });
      finishOpen();
      return;
    }

    gsap
      .timeline({ onComplete: finishOpen })
      .fromTo(
        backdrop,
        { opacity: 0 },
        { opacity: 1, duration: 0.42, ease: 'power1.out' },
        0
      )
      .to(
        panel,
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: MODAL_DURATION,
          ease: 'power3.out',
        },
        0.05
      );
  }

  function openWithGhost(card, finishOpen) {
    const fromRect = card.getBoundingClientRect();
    const toRect = panel.getBoundingClientRect();

    gsap.set(panel, { autoAlpha: 0 });
    gsap.set(bodyEl, { opacity: 0, y: 20 });
    gsap.set(visualEl, { opacity: 0, scale: 1.02, transformOrigin: '50% 50%' });
    gsap.set(closeBtn, { opacity: 0 });
    gsap.set([prevBtn, nextBtn].filter(Boolean), { opacity: 0 });

    ghostEl = createGhost(card, fromRect);
    card.classList.add('is-origin-hidden');

    gsap.fromTo(
      backdrop,
      { opacity: 0 },
      { opacity: 1, duration: reducedMotion ? 0.01 : 0.4, ease: 'power1.out' }
    );

    if (reducedMotion) {
      gsap.set(ghostEl, {
        top: toRect.top,
        left: toRect.left,
        width: toRect.width,
        height: toRect.height,
        opacity: 0,
      });
      finishOpen();
      return;
    }

    const panelRadius = getComputedStyle(panel).borderRadius || '0.65rem';

    gsap
      .timeline({ onComplete: finishOpen })
      .to(
        ghostEl,
        {
          top: toRect.top,
          left: toRect.left,
          width: toRect.width,
          height: toRect.height,
          borderRadius: panelRadius,
          opacity: 0,
          duration: GHOST_DURATION,
          ease: 'none',
        },
        0
      )
      .to(
        panel,
        {
          autoAlpha: 1,
          duration: 0.42,
          ease: 'none',
        },
        0.08
      )
      .to(
        visualEl,
        {
          opacity: 1,
          scale: 1,
          duration: 0.4,
          ease: 'none',
        },
        0.12
      )
      .to(
        bodyEl,
        {
          opacity: 1,
          y: 0,
          duration: 0.38,
          ease: 'none',
        },
        0.16
      )
      .to(
        [closeBtn, prevBtn, nextBtn].filter(Boolean),
        {
          opacity: 1,
          duration: 0.32,
          ease: 'none',
        },
        0.2
      );
  }

  function close() {
    if (!isOpen || animating || !activeCard) return;
    animating = true;

    const card = activeCard;

    panel.classList.remove('is-scrollable');
    bodyEl?.classList.remove('is-scrollable');

    const finishClose = () => {
      killSlideTween();
      killViewportTween();
      setSliderLoading(false);
      destroyGhost();
      gsap.set(
        [panel, bodyEl, backdrop, visualEl, closeBtn, prevBtn, nextBtn, slidesRoot].filter(
          Boolean
        ),
        { clearProps: 'all' }
      );
      modal.classList.remove('is-open');
      modal.hidden = true;
      document.documentElement.classList.remove('modal-open');
      panel.setAttribute('aria-hidden', 'true');
      card.classList.remove('is-origin-hidden');
      activeCard = null;
      activeProject = null;
      isOpen = false;
      animating = false;
      sliding = false;
      switchingViewport = false;
      slideIndex = 0;
      slides = [];
      viewportMode = 'desktop';
      sliderEl?.removeAttribute('data-viewport-mode');
      panelNav?.unlock?.();
      if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus({ preventScroll: true });
      }
    };

    if (!USE_GHOST) {
      closePlain(finishClose);
      return;
    }

    closeWithGhost(card, finishClose);
  }

  function closePlain(finishClose) {
    if (reducedMotion) {
      finishClose();
      return;
    }

    gsap
      .timeline({ onComplete: finishClose })
      .to(
        panel,
        {
          autoAlpha: 0,
          y: 16,
          scale: 0.98,
          duration: MODAL_DURATION * 0.85,
          ease: 'power3.in',
        },
        0
      )
      .to(
        backdrop,
        {
          opacity: 0,
          duration: 0.4,
          ease: 'power1.in',
        },
        0.06
      );
  }

  function closeWithGhost(card, finishClose) {
    const toRect = card.getBoundingClientRect();
    const fromRect = panel.getBoundingClientRect();
    const panelRadius = getComputedStyle(panel).borderRadius || '0.65rem';
    const cardRadius = getComputedStyle(card).borderRadius || '0.5rem';

    ghostEl = createGhost(card, fromRect, { borderRadius: panelRadius });
    gsap.set(ghostEl, { opacity: 0 });

    if (reducedMotion) {
      finishClose();
      return;
    }

    gsap
      .timeline({ onComplete: finishClose })
      .to(
        ghostEl,
        {
          top: toRect.top,
          left: toRect.left,
          width: toRect.width,
          height: toRect.height,
          borderRadius: cardRadius,
          opacity: 1,
          duration: GHOST_DURATION,
          ease: 'none',
        },
        0
      )
      .to(
        [closeBtn, prevBtn, nextBtn].filter(Boolean),
        {
          opacity: 0,
          duration: 0.32,
          ease: 'power2.in',
        },
        0
      )
      .to(
        bodyEl,
        {
          opacity: 0,
          y: 20,
          duration: 0.38,
          ease: 'power2.in',
        },
        0.02
      )
      .to(
        visualEl,
        {
          opacity: 0,
          scale: 1.02,
          duration: 0.4,
          ease: 'power2.in',
        },
        0.03
      )
      .to(
        panel,
        {
          autoAlpha: 0,
          duration: 0.42,
          ease: 'power2.in',
        },
        0.05
      )
      .to(
        backdrop,
        {
          opacity: 0,
          duration: 0.4,
          ease: 'power1.in',
        },
        0.12
      );
  }

  function createGhost(card, rect, { borderRadius } = {}) {
    destroyGhost();
    const clone = card.cloneNode(true);
    clone.classList.add('card-ghost-fly');
    clone.classList.remove('is-origin-hidden');
    clone.removeAttribute('data-work-item');
    clone.removeAttribute('data-flip');
    clone.setAttribute('aria-hidden', 'true');
    clone.tabIndex = -1;
    clone.style.cursor = 'default';
    clone.style.transform = 'none';

    const radius =
      borderRadius || getComputedStyle(card).borderRadius || '0.5rem';

    gsap.set(clone, {
      position: 'fixed',
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      margin: 0,
      zIndex: 95,
      overflow: 'hidden',
      pointerEvents: 'none',
      boxSizing: 'border-box',
      borderRadius: radius,
    });

    document.body.appendChild(clone);


    const srcThumbs = card.querySelectorAll('.work-card__thumb');
    const ghostThumbs = clone.querySelectorAll('.work-card__thumb');
    srcThumbs.forEach((srcThumb, i) => {
      const ghostThumb = ghostThumbs[i];
      if (!ghostThumb) return;
      const cs = getComputedStyle(srcThumb);
      ghostThumb.style.transition = 'none';
      ghostThumb.style.boxShadow = cs.boxShadow;
      ghostThumb.style.translate = 'none';
      ghostThumb.style.rotate = 'none';
      ghostThumb.style.scale = 'none';
      ghostThumb.style.transform =
        cs.transform === 'none' ? 'none' : cs.transform;
    });

    return clone;
  }

  function destroyGhost() {
    if (ghostEl) {
      ghostEl.remove();
      ghostEl = null;
    }
  }

  function populate(project) {
    activeProject = project;
    titleEl.textContent = project.title;
    metaEl.textContent = [localized(project.role), project.year]
      .filter(Boolean)
      .join(' · ');
    summaryEl.innerHTML = formatSummary(localized(project.summary) || '');
    visualEl?.style.setProperty(
      '--modal-gradient',
      project.modalGradient || FALLBACK_MODAL_GRADIENT
    );
    viewportMode = 'desktop';
    syncViewportControls(project);
    buildSlider(project, viewportMode, { instant: true });
  }

  function hasMobileGallery(project) {
    return Array.isArray(project?.galleryMobile) && project.galleryMobile.length > 0;
  }

  function syncProjectLink(project) {
    if (!linkEl) return;

    const url = typeof project?.url === 'string' ? project.url.trim() : '';
    if (!url) {
      linkEl.hidden = true;
      linkEl.removeAttribute('href');
      linkEl.removeAttribute('data-tooltip');
      return;
    }

    let label = t('modal.liveSite');
    try {
      const host = new URL(url).hostname.replace(/^www\./i, '');
      label = tf('modal.liveSiteNamed', { host });
    } catch {
      
    }

    linkEl.href = url;
    linkEl.hidden = false;
    linkEl.setAttribute('aria-label', label);
    linkEl.setAttribute('data-tooltip', url.replace(/^https?:\/\//i, ''));
  }

  function syncViewportControls(project) {
    const hasMobile = hasMobileGallery(project);
    const hasLink =
      typeof project?.url === 'string' && project.url.trim().length > 0;

    syncProjectLink(project);

    if (viewportEl) {
      viewportEl.hidden = !(hasMobile || hasLink);
      bodyEl?.classList.toggle('has-viewport-actions', hasMobile || hasLink);
    }
    if (viewportSwitch) {
      viewportSwitch.hidden = !hasMobile;
    }
    updateViewportButtons('desktop', { skipThumb: true });
  }

  function updateViewportButtons(mode, { skipThumb = false } = {}) {
    viewportBtns.forEach((btn) => {
      const active = btn.dataset.viewport === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
    if (!skipThumb) syncViewportThumb(mode);
  }

  function syncViewportThumb(mode = viewportMode, instant = false) {
    if (
      !viewportSwitch ||
      !viewportThumb ||
      viewportEl?.hidden ||
      viewportSwitch.hidden
    ) {
      return;
    }

    const activeBtn =
      viewportSwitch.querySelector(`.viewport-switch__btn[data-viewport="${mode}"]`) ||
      viewportSwitch.querySelector('.viewport-switch__btn.is-active');
    if (!activeBtn) return;

    const pad = parseFloat(getComputedStyle(viewportSwitch).paddingLeft) || 0;
    const x = activeBtn.offsetLeft - pad;
    const w = activeBtn.offsetWidth;

    if (instant || reducedMotion) {
      const prev = viewportThumb.style.transition;
      viewportThumb.style.transition = 'none';
      viewportThumb.style.width = `${w}px`;
      viewportThumb.style.transform = `translateX(${x}px)`;
      void viewportThumb.offsetWidth;
      viewportThumb.style.transition = prev;
      return;
    }

    viewportThumb.style.width = `${w}px`;
    viewportThumb.style.transform = `translateX(${x}px)`;
  }

  function getGalleryForMode(project, mode) {
    if (mode === 'mobile' && hasMobileGallery(project)) {
      return project.galleryMobile;
    }
    if (Array.isArray(project.gallery) && project.gallery.length) {
      return project.gallery;
    }
    return FALLBACK_GALLERY;
  }

  function setViewportMode(mode) {
    if (!activeProject || !isOpen || animating) return;
    if (mode === viewportMode || switchingViewport || sliding) return;
    if (mode === 'mobile' && !hasMobileGallery(activeProject)) return;

    const keepIndex = slideIndex;
    const nextImages = getGalleryForMode(activeProject, mode);
    const nextIndex = Math.min(
      keepIndex,
      Math.max(0, nextImages.length - 1)
    );
    const nextSrc = nextImages[nextIndex];
    const outImg = slides[slideIndex]?.querySelector('img');

    killViewportTween();
    killSlideTween();
    switchingViewport = true;
    updateViewportButtons(mode);

    if (reducedMotion || !outImg || !visualEl || !nextSrc) {
      viewportMode = mode;
      buildSlider(activeProject, mode, {
        instant: true,
        startIndex: nextIndex,
      });
      switchingViewport = false;
      return;
    }


    const dir = mode === 'mobile' ? 1 : -1;
    const fromRadius = viewportMode === 'mobile' ? 15 : 8;
    const toRadius = mode === 'mobile' ? 15 : 8;
    const outRect = outImg.getBoundingClientRect();

    const stage = document.createElement('div');
    stage.className = 'project-modal__device-swap';
    stage.setAttribute('aria-hidden', 'true');

    const layerOut = document.createElement('img');
    layerOut.className = 'project-modal__device-swap-img is-out';
    layerOut.src = outImg.currentSrc || outImg.src;
    layerOut.alt = '';

    const layerIn = document.createElement('img');
    layerIn.className = 'project-modal__device-swap-img is-in';
    layerIn.src = nextSrc;
    layerIn.alt = '';
    layerIn.decoding = 'async';

    stage.append(layerOut, layerIn);
    visualEl.appendChild(stage);
    swapEl = stage;

    const stageRect = stage.getBoundingClientRect();
    const outLayout = measureRectInStage(outRect, stageRect);

    setSwapLayer(layerOut, outLayout, {
      borderRadius: fromRadius,
      x: 0,
      rotationY: 0,
      autoAlpha: 1,
      z: 0,
    });
    gsap.set(layerIn, { autoAlpha: 0 });

    viewportMode = mode;
    buildSlider(activeProject, mode, {
      instant: false,
      startIndex: nextIndex,
    });
    gsap.set(slidesRoot, { opacity: 0, visibility: 'visible' });

    const targetImg = slides[nextIndex]?.querySelector('img');

    const finishSwap = () => {
      destroySwap();
      gsap.set(slidesRoot, { clearProps: 'opacity,visibility' });
      gsap.set(slidesRoot, { autoAlpha: 1 });
      switchingViewport = false;
      viewportTween = null;
    };

    const measureTarget = () => {
      void slidesRoot.offsetWidth;
      void targetImg?.offsetWidth;
      const currentStageRect = stage.getBoundingClientRect();
      const rect = targetImg?.getBoundingClientRect();
      if (!rect || rect.width <= 2 || rect.height <= 2) return null;
      return measureRectInStage(rect, currentStageRect);
    };

    const fallbackTarget = () => {
      const currentStageRect = stage.getBoundingClientRect();
      const ratioW = mode === 'mobile' ? 0.42 : 2.1;
      const ratioH = mode === 'mobile' ? 1.35 : 0.85;
      const width =
        mode === 'mobile'
          ? outLayout.width * ratioW
          : Math.min(outLayout.width * ratioW, visualEl.clientWidth * 0.86);
      const height =
        mode === 'mobile'
          ? outLayout.height * ratioH
          : Math.min(outLayout.height * ratioH, visualEl.clientHeight * 0.78);
      return {
        width,
        height,
        centerX: currentStageRect.width / 2,
        centerY: currentStageRect.height / 2,
      };
    };

    const runSwap = () => {
      const target = measureTarget() ?? fallbackTarget();
      const slideX = Math.min(visualEl.clientWidth * 0.28, 160);

      setSwapLayer(layerIn, target, {
        borderRadius: toRadius,
        x: slideX * dir,
        rotationY: -14 * dir,
        autoAlpha: 0,
        scale: 0.94,
        z: -40,
      });

      viewportTween = gsap
        .timeline({ onComplete: finishSwap })
        .to(
          layerOut,
          {
            x: -slideX * dir,
            rotationY: 16 * dir,
            autoAlpha: 0,
            scale: 0.92,
            z: -60,
            duration: VIEWPORT_SWAP * 0.78,
            ease: 'power2.in',
          },
          0
        )
        .to(
          layerIn,
          {
            x: 0,
            rotationY: 0,
            autoAlpha: 1,
            scale: 1,
            z: 0,
            duration: VIEWPORT_SWAP,
            ease: 'power2.out',
          },
          VIEWPORT_SWAP * 0.18
        );
    };

    const waitImg = (img) =>
      new Promise((resolve) => {
        if (!img || (img.complete && img.naturalWidth > 0)) {
          resolve();
          return;
        }
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });

    Promise.all([waitImg(layerIn), waitImg(targetImg)])
      .then(waitStableLayout)
      .then(runSwap);
  }

  function destroySwap() {
    if (swapEl) {
      swapEl.remove();
      swapEl = null;
    }
  }

  function setSliderLoading(on) {
    clearTimeout(loaderTimer);
    loaderTimer = null;
    if (!sliderEl || !loaderEl) return;

    if (!on) {
      loaderToken += 1;
      sliderEl.classList.remove('is-loading');
      sliderEl.removeAttribute('aria-busy');
      loaderEl.hidden = true;
      return;
    }

    const token = ++loaderToken;
    loaderTimer = window.setTimeout(() => {
      if (token !== loaderToken) return;
      sliderEl.classList.add('is-loading');
      sliderEl.setAttribute('aria-busy', 'true');
      loaderEl.hidden = false;
    }, 140);
  }

  function buildSlider(project, mode = 'desktop', { instant = false, startIndex = 0 } = {}) {
    killSlideTween();
    sliding = false;

    const images = getGalleryForMode(project, mode);
    const initial = Math.min(
      Math.max(0, startIndex),
      Math.max(0, images.length - 1)
    );

    preloadGallery(images);
    setSliderLoading(true);

    slidesRoot.replaceChildren();
    let initialReady = Promise.resolve();

    images.forEach((src, i) => {
      const slide = document.createElement('div');
      slide.className = `project-modal__slide project-modal__slide--${mode}`;
      slide.dataset.slideIndex = String(i);
      if (i === initial) slide.classList.add('is-active');

      const img = document.createElement('img');
      img.src = src;
      const viewLabel =
        mode === 'mobile' ? t('modal.mobile') : t('modal.desktop');
      img.alt = tf('modal.slideAlt', {
        title: project.title,
        view: viewLabel,
        index: i + 1,
      });
      img.loading = 'eager';
      img.decoding = 'async';
      if (i === initial) img.fetchPriority = 'high';
      const ready = revealSlideImage(img);
      if (i === initial) initialReady = ready;
      slide.appendChild(img);
      slidesRoot.appendChild(slide);
    });

    initialReady.finally(() => setSliderLoading(false));

    slides = gsap.utils.toArray('.project-modal__slide', slidesRoot);
    slideIndex = initial;
    buildBullets(images.length, initial, project.title, mode);

    gsap.set(slides, { autoAlpha: 0, x: 0 });
    if (slides[initial]) gsap.set(slides[initial], { autoAlpha: 1, x: 0 });
    if (instant) gsap.set(slidesRoot, { autoAlpha: 1, clearProps: 'opacity,visibility' });

    sliderEl?.setAttribute('data-viewport-mode', mode);

    const single = slides.length <= 1;
    sliderEl?.toggleAttribute('data-single', single);
    if (prevBtn) prevBtn.disabled = single;
    if (nextBtn) nextBtn.disabled = single;
  }

  function buildBullets(count, active, title, mode) {
    if (!bulletsRoot) return;
    bulletsRoot.replaceChildren();
    if (count <= 1) return;

    const viewLabel =
      mode === 'mobile' ? t('modal.mobile') : t('modal.desktop');
    for (let i = 0; i < count; i++) {
      const bullet = document.createElement('button');
      bullet.type = 'button';
      bullet.className = 'project-modal__bullet';
      bullet.dataset.bulletIndex = String(i);
      bullet.setAttribute('role', 'tab');
      bullet.setAttribute(
        'aria-label',
        tf('modal.bullet', {
          title,
          view: viewLabel,
          current: i + 1,
          total: count,
        })
      );
      if (i === active) bullet.classList.add('is-active');
      bullet.setAttribute('aria-selected', String(i === active));
      bulletsRoot.appendChild(bullet);
    }
  }

  function syncBullets(active) {
    if (!bulletsRoot) return;
    bulletsRoot.querySelectorAll('[data-bullet-index]').forEach((bullet) => {
      const on = Number(bullet.dataset.bulletIndex) === active;
      bullet.classList.toggle('is-active', on);
      bullet.setAttribute('aria-selected', String(on));
    });
  }

  function goToSlide(rawIndex) {
    if (!slides.length || sliding || animating || switchingViewport) return;
    if (slides.length <= 1) return;

    const next = ((rawIndex % slides.length) + slides.length) % slides.length;
    if (next === slideIndex) return;

    sliding = true;
    const current = slides[slideIndex];
    const incoming = slides[next];
    let direction = next > slideIndex ? 1 : -1;
    if (slideIndex === 0 && next === slides.length - 1) direction = -1;
    if (slideIndex === slides.length - 1 && next === 0) direction = 1;

    const offset = 48;
    const duration = reducedMotion ? 0.01 : SLIDE_DURATION;

    current.classList.remove('is-active');
    incoming.classList.add('is-active');
    syncBullets(next);

    killSlideTween();
    slideTween = gsap
      .timeline({
        defaults: { ease: 'power3.inOut' },
        onComplete: () => {
          slideIndex = next;
          sliding = false;
          gsap.set(current, { x: 0 });
        },
      })
      .to(
        current,
        {
          autoAlpha: 0,
          x: -offset * direction,
          duration,
        },
        0
      )
      .fromTo(
        incoming,
        { autoAlpha: 0, x: offset * direction },
        { autoAlpha: 1, x: 0, duration },
        0
      );
  }

  function killSlideTween() {
    if (slideTween) {
      slideTween.kill();
      slideTween = null;
    }
  }

  function killViewportTween() {
    if (viewportTween) {
      viewportTween.kill();
      viewportTween = null;
    }
    destroySwap();
    switchingViewport = false;
    if (slidesRoot) {
      gsap.set(slidesRoot, { clearProps: 'opacity,visibility' });
    }
  }

  document.addEventListener('portfolio:locale', () => {
    if (activeProject && isOpen) populate(activeProject);
  });

  return { openFromCard, close };
}

function formatSummary(text) {
  const escaped = String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
  return escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}
