import gsap from 'gsap';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const FALLBACK_GALLERY = ['/projects/mac.webp', '/projects/iphone.webp'];
const SLIDE_DURATION = 0.55;
const GHOST_DURATION = 0.55;
const VIEWPORT_FADE = 0.22;

/**
 * Opción 2 — Ghost / floating layer:
 * clone fijo de la card → anima al rect del modal → handoff al modal real.
 * La card original se oculta debajo del ghost (sin flash en blanco).
 */
export function initProjectModal({ projects, panelNav } = {}) {
  const list = document.querySelector('[data-works]');
  const modal = document.querySelector('[data-project-modal]');
  if (!list || !modal || !projects?.length) return;

  const backdrop = modal.querySelector('[data-modal-backdrop]');
  const panel = modal.querySelector('[data-modal-panel]');
  const visualEl = modal.querySelector('[data-modal-visual]');
  const sliderEl = modal.querySelector('[data-modal-slider]');
  const slidesRoot = modal.querySelector('[data-modal-slides]');
  const prevBtn = modal.querySelector('[data-modal-prev]');
  const nextBtn = modal.querySelector('[data-modal-next]');
  const titleEl = modal.querySelector('[data-modal-title]');
  const metaEl = modal.querySelector('[data-modal-meta]');
  const summaryEl = modal.querySelector('[data-modal-summary]');
  const closeBtn = modal.querySelector('[data-modal-close]');
  const bodyEl = modal.querySelector('[data-modal-body]');
  const viewportEl = modal.querySelector('[data-modal-viewport]');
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

  list.addEventListener('click', (event) => {
    const card = event.target.closest('[data-work-item]');
    if (!card || animating) return;
    event.preventDefault();
    openFromCard(card);
  });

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

  function openFromCard(card) {
    const project = byId[card.dataset.projectId];
    if (!project || isOpen || animating) return;

    lastFocus = document.activeElement;
    activeCard = card;
    animating = true;
    isOpen = true;
    panelNav?.lock?.();

    populate(project);

    const fromRect = card.getBoundingClientRect();

    modal.hidden = false;
    document.documentElement.classList.add('modal-open');
    modal.classList.add('is-open');
    panel.classList.remove('is-scrollable');
    panel.setAttribute('aria-hidden', 'false');

    void panel.offsetWidth;
    const toRect = panel.getBoundingClientRect();

    gsap.set(panel, { autoAlpha: 0 });
    gsap.set(bodyEl, { opacity: 0, y: 20 });
    gsap.set(visualEl, { opacity: 0, scale: 1.02, transformOrigin: '50% 50%' });
    gsap.set(closeBtn, { opacity: 0 });
    gsap.set([prevBtn, nextBtn].filter(Boolean), { opacity: 0 });

    ghostEl = createGhost(card, fromRect);
    card.classList.add('is-origin-hidden');

    const finishOpen = () => {
      destroyGhost();
      gsap.set(panel, { autoAlpha: 1, clearProps: 'opacity,visibility' });
      gsap.set(visualEl, { opacity: 1, scale: 1, clearProps: 'transform' });
      gsap.set(bodyEl, { opacity: 1, y: 0, clearProps: 'transform' });
      gsap.set([closeBtn, prevBtn, nextBtn].filter(Boolean), { opacity: 1 });

      if (bodyEl.scrollHeight > bodyEl.clientHeight + 1) {
        bodyEl.classList.add('is-scrollable');
      }

      closeBtn?.focus({ preventScroll: true });
      animating = false;
    };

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
          ease: 'power3.inOut',
        },
        0
      )
      .to(
        panel,
        {
          autoAlpha: 1,
          duration: 0.42,
          ease: 'power2.out',
        },
        0.08
      )
      .to(
        visualEl,
        {
          opacity: 1,
          scale: 1,
          duration: 0.4,
          ease: 'power2.out',
        },
        0.12
      )
      .to(
        bodyEl,
        {
          opacity: 1,
          y: 0,
          duration: 0.38,
          ease: 'power2.out',
        },
        0.16
      )
      .to(
        [closeBtn, prevBtn, nextBtn].filter(Boolean),
        {
          opacity: 1,
          duration: 0.32,
          ease: 'power2.out',
        },
        0.2
      );
  }

  function close() {
    if (!isOpen || animating || !activeCard) return;
    animating = true;

    const card = activeCard;
    const toRect = card.getBoundingClientRect();
    const fromRect = panel.getBoundingClientRect();

    panel.classList.remove('is-scrollable');
    bodyEl?.classList.remove('is-scrollable');

    const finishClose = () => {
      killSlideTween();
      killViewportTween();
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
          ease: 'power3.inOut',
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

    // Preserve source thumb transform (hover flattens; clone isn't :hover → would snap to tilt)
    const srcThumb = card.querySelector('.work-card__thumb');
    const ghostThumb = clone.querySelector('.work-card__thumb');
    if (srcThumb && ghostThumb) {
      const cs = getComputedStyle(srcThumb);
      ghostThumb.style.transform = cs.transform === 'none' ? 'none' : cs.transform;
      ghostThumb.style.boxShadow = cs.boxShadow;
      ghostThumb.style.transition = 'none';
    }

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
    metaEl.textContent = `${project.role} · ${project.year}`;
    summaryEl.textContent = project.summary || '';
    slidesRoot?.style.setProperty(
      '--modal-gradient',
      project.modalGradient ||
        'radial-gradient(rgb(255, 219, 131), rgb(99 77 35))'
    );
    viewportMode = 'desktop';
    syncViewportControls(project);
    buildSlider(project, viewportMode, { instant: true });
  }

  function hasMobileGallery(project) {
    return Array.isArray(project?.galleryMobile) && project.galleryMobile.length > 0;
  }

  function syncViewportControls(project) {
    const show = hasMobileGallery(project);
    if (viewportEl) {
      viewportEl.hidden = !show;
      bodyEl?.classList.toggle('has-viewport-switch', show);
    }
    updateViewportButtons('desktop');
  }

  function updateViewportButtons(mode) {
    viewportBtns.forEach((btn) => {
      const active = btn.dataset.viewport === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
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

    switchingViewport = true;
    updateViewportButtons(mode);

    const duration = reducedMotion ? 0.01 : VIEWPORT_FADE;
    killViewportTween();

    viewportTween = gsap
      .timeline({
        defaults: { ease: 'power2.inOut' },
        onComplete: () => {
          viewportMode = mode;
          buildSlider(activeProject, mode, { instant: true });
          gsap.set(slidesRoot, { autoAlpha: 0 });
          viewportTween = gsap.to(slidesRoot, {
            autoAlpha: 1,
            duration,
            ease: 'power2.out',
            onComplete: () => {
              switchingViewport = false;
              viewportTween = null;
            },
          });
        },
      })
      .to(slidesRoot, { autoAlpha: 0, duration });
  }

  function buildSlider(project, mode = 'desktop', { instant = false } = {}) {
    killSlideTween();
    sliding = false;

    const images = getGalleryForMode(project, mode);

    slidesRoot.replaceChildren();
    images.forEach((src, i) => {
      const slide = document.createElement('div');
      slide.className = `project-modal__slide project-modal__slide--${mode}`;
      slide.dataset.slideIndex = String(i);
      if (i === 0) slide.classList.add('is-active');

      const img = document.createElement('img');
      img.src = src;
      img.alt = `${project.title} — ${mode} ${i + 1}`;
      img.loading = i === 0 ? 'eager' : 'lazy';
      img.decoding = 'async';
      slide.appendChild(img);
      slidesRoot.appendChild(slide);
    });

    slides = gsap.utils.toArray('.project-modal__slide', slidesRoot);
    slideIndex = 0;

    gsap.set(slides, { autoAlpha: 0, x: 0 });
    if (slides[0]) gsap.set(slides[0], { autoAlpha: 1, x: 0 });
    if (instant) gsap.set(slidesRoot, { autoAlpha: 1 });

    sliderEl?.setAttribute('data-viewport-mode', mode);

    const single = slides.length <= 1;
    sliderEl?.toggleAttribute('data-single', single);
    if (prevBtn) prevBtn.disabled = single;
    if (nextBtn) nextBtn.disabled = single;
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
  }

  return { openFromCard, close };
}
