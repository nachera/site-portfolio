import { gsap } from 'gsap';
import { projects } from '../data/projects.js';
import { onLocaleChange, t, tf } from '../i18n/index.js';
import { scrollToSection } from './scroll-nav.js';

const FADE = 0.65;
const SLIDE = 0.55;
const OFFSET = 72;
const SWIPE = 52;

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function pairsOf(project) {
  const desktop = project.gallery ?? [];
  const mobile = project.galleryMobile ?? [];
  const count = Math.max(desktop.length, mobile.length);
  return Array.from({ length: count }, (_, index) => ({
    desktop: desktop[index] ?? desktop[desktop.length - 1] ?? '',
    mobile: mobile[index] ?? mobile[mobile.length - 1] ?? '',
  })).filter((pair) => pair.desktop || pair.mobile);
}

function whenReady(img) {
  if (!img) return Promise.resolve();
  return new Promise((resolve) => {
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

function createShowcase(section, { onOpen, onSync } = {}) {
  const project = projects.find((item) => item.id === section.dataset.projectId);
  const inner = section.querySelector('.project__inner');
  const showcase = section.querySelector('[data-project-showcase]');
  const pairsRoot = section.querySelector('[data-project-pairs]');
  const bulletsRoot = section.querySelector('[data-project-bullets]');
  const moreBtn = section.querySelector('[data-project-more]');
  const closeBtn = section.querySelector('[data-project-close]');
  const prevBtn = section.querySelector('[data-pair-prev]');
  const nextBtn = section.querySelector('[data-pair-next]');
  const deviceBtn = section.querySelector('[data-device-switch]');
  const titleEl = section.querySelector('[data-showcase-title]');

  if (!project || !inner || !showcase || !pairsRoot || !moreBtn || !closeBtn) return null;

  const pairs = pairsOf(project);
  if (!pairs.length) return null;

  let open = false;
  let busy = false;
  let sliding = false;
  let index = 0;
  let slides = [];
  let built = false;
  let slideTween = null;
  let fadeTween = null;
  let titleTween = null;
  let deviceTween = null;
  let device = 'mobile';

  gsap.set(showcase, { autoAlpha: 0 });
  if (titleEl) {
    titleEl.textContent = project.title;
    gsap.set(titleEl, { autoAlpha: 0 });
  }

  const duration = () => (reducedMotion() ? 0.01 : FADE);

  function framesOf(slide) {
    return {
      desktop: slide?.querySelector('.project__pair-desktop'),
      mobile: slide?.querySelector('.project__pair-mobile'),
    };
  }

  function applyDeviceFrame(slide, next, { animate = false } = {}) {
    const { desktop, mobile } = framesOf(slide);
    if (!compactShowcase()) {
      gsap.set([desktop, mobile].filter(Boolean), { autoAlpha: 1, scale: 1 });
      return null;
    }

    const incoming = next === 'desktop' ? desktop : mobile;
    const outgoing = next === 'desktop' ? mobile : desktop;
    if (!incoming && !outgoing) return null;
    if (!incoming || !outgoing) {
      gsap.set((incoming ?? outgoing), { autoAlpha: 1, scale: 1 });
      return null;
    }

    if (!animate || reducedMotion()) {
      if (outgoing && outgoing !== incoming) gsap.set(outgoing, { autoAlpha: 0, scale: 0.96 });
      if (incoming) gsap.set(incoming, { autoAlpha: 1, scale: 1 });
      return null;
    }

    return gsap
      .timeline()
      .to(outgoing, { autoAlpha: 0, scale: 0.96, duration: 0.4, ease: 'expo.out' }, 0)
      .fromTo(
        incoming,
        { autoAlpha: 0, scale: 1.04 },
        { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'expo.out' },
        0.06
      );
  }

  function syncDeviceIcons({ animate = false } = {}) {
    if (!deviceBtn) return;
    const deskIcon = deviceBtn.querySelector('.project__device-icon--desktop');
    const phoneIcon = deviceBtn.querySelector('.project__device-icon--mobile');
    const showDeskIcon = device === 'mobile';
    if (!deskIcon || !phoneIcon) return;

    if (animate && !reducedMotion()) {
      gsap
        .timeline()
        .to(showDeskIcon ? phoneIcon : deskIcon, { autoAlpha: 0, duration: 0.18, ease: 'power2.out' }, 0)
        .fromTo(
          showDeskIcon ? deskIcon : phoneIcon,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.22, ease: 'power2.out' },
          0.06
        );
      return;
    }

    gsap.set(deskIcon, { autoAlpha: showDeskIcon ? 1 : 0 });
    gsap.set(phoneIcon, { autoAlpha: showDeskIcon ? 0 : 1 });
  }

  function setDevice(next, { animate = false } = {}) {
    const target = next === 'desktop' ? 'desktop' : 'mobile';
    if (animate && target === device) return;

    device = target;
    showcase.dataset.device = device;
    deviceTween?.kill();

    const current = slides[index];
    slides.forEach((slide) => {
      const tween = applyDeviceFrame(slide, device, { animate: animate && slide === current });
      if (tween) deviceTween = tween;
    });

    syncDeviceIcons({ animate });
    if (!deviceBtn) return;
    deviceBtn.setAttribute('aria-pressed', String(device === 'desktop'));
    deviceBtn.setAttribute(
      'aria-label',
      t(device === 'mobile' ? 'project.viewDesktop' : 'project.viewMobile')
    );
  }

  function syncLabels() {
    closeBtn.setAttribute('aria-label', t('project.close'));
    prevBtn?.setAttribute('aria-label', t('project.prevSlide'));
    nextBtn?.setAttribute('aria-label', t('project.nextSlide'));
    moreBtn.setAttribute('aria-expanded', String(open));
    setDevice(device);
  }

  function syncBullets() {
    bulletsRoot?.querySelectorAll('[data-bullet-index]').forEach((bullet) => {
      const on = Number(bullet.dataset.bulletIndex) === index;
      bullet.classList.toggle('is-active', on);
      bullet.setAttribute('aria-selected', String(on));
    });
  }

  function buildBullets() {
    if (!bulletsRoot) return;
    bulletsRoot.replaceChildren();
    if (pairs.length <= 1) return;
    pairs.forEach((_, i) => {
      const bullet = document.createElement('button');
      bullet.type = 'button';
      bullet.className = 'project__bullet';
      bullet.dataset.bulletIndex = String(i);
      bullet.setAttribute('role', 'tab');
      bullet.setAttribute(
        'aria-label',
        tf('project.bullet', { title: project.title, current: i + 1, total: pairs.length })
      );
      bullet.setAttribute('aria-selected', String(i === index));
      if (i === index) bullet.classList.add('is-active');
      bulletsRoot.appendChild(bullet);
    });
  }

  function buildPairs() {
    pairsRoot.replaceChildren();
    pairs.forEach((pair, i) => {
      const slide = document.createElement('div');
      slide.className = 'project__pair';
      if (i === 0) slide.classList.add('is-active');
      const alt = tf('project.pairAlt', { title: project.title, index: i + 1 });
      if (pair.desktop) {
        const desktop = document.createElement('img');
        desktop.className = 'project__pair-desktop';
        desktop.src = pair.desktop;
        desktop.alt = alt;
        desktop.decoding = 'async';
        desktop.loading = i === 0 ? 'eager' : 'lazy';
        slide.appendChild(desktop);
      }
      if (pair.mobile) {
        const mobile = document.createElement('img');
        mobile.className = 'project__pair-mobile';
        mobile.src = pair.mobile;
        mobile.alt = '';
        mobile.decoding = 'async';
        mobile.loading = i === 0 ? 'eager' : 'lazy';
        slide.appendChild(mobile);
      }
      pairsRoot.appendChild(slide);
    });

    slides = gsap.utils.toArray('.project__pair', pairsRoot);
    index = 0;
    gsap.set(slides, { autoAlpha: 0, x: 0 });
    if (slides[0]) gsap.set(slides[0], { autoAlpha: 1, x: 0 });
    const single = slides.length <= 1;
    showcase.toggleAttribute('data-single', single);
    if (prevBtn) prevBtn.disabled = single;
    if (nextBtn) nextBtn.disabled = single;
    buildBullets();

    return Promise.all(
      [...slides[0].querySelectorAll('img')].map((img) => whenReady(img))
    );
  }

  function compactShowcase() {
    return window.matchMedia('(max-width: 1023px)').matches;
  }

  function titleRise() {
    return titleEl ? titleEl.offsetHeight + 18 : 24;
  }

  function placeChrome() {
    if (compactShowcase()) {
      gsap.set([titleEl, closeBtn].filter(Boolean), { clearProps: 'left,top' });
      return;
    }

    const slide = slides[index];
    const desktop = slide?.querySelector('.project__pair-desktop');
    const mobile = slide?.querySelector('.project__pair-mobile');
    if (!desktop && !mobile) return;

    const stage = showcase.getBoundingClientRect();
    const titleTop = desktop && titleEl
      ? desktop.getBoundingClientRect().top - stage.top - titleEl.offsetHeight - 16
      : 0;

    if (titleEl && desktop) {
      gsap.set(titleEl, {
        left: desktop.getBoundingClientRect().left - stage.left,
        top: titleTop,
      });
    }

    const edge = (mobile ?? desktop).getBoundingClientRect();
    gsap.set(closeBtn, {
      left: edge.right - stage.left - closeBtn.offsetWidth,
      top: titleEl
        ? titleTop + (titleEl.offsetHeight - closeBtn.offsetHeight) / 2
        : edge.top - stage.top - closeBtn.offsetHeight - 16,
    });
  }

  function revealTitle() {
    if (!titleEl) return;
    placeChrome();
    titleTween?.kill();
    titleTween = gsap.fromTo(
      titleEl,
      { autoAlpha: 0, y: titleRise() },
      { autoAlpha: 1, y: 0, duration: reducedMotion() ? 0.01 : 0.75, ease: 'expo.out' }
    );
  }

  function resetTitle() {
    if (!titleEl) return;
    titleTween?.kill();
    gsap.set(titleEl, { autoAlpha: 0, y: titleRise() });
  }

  function goTo(rawIndex) {
    if (!open || sliding || busy || slides.length <= 1) return;
    const next = ((rawIndex % slides.length) + slides.length) % slides.length;
    if (next === index) return;

    sliding = true;
    const current = slides[index];
    const incoming = slides[next];
    let direction = next > index ? 1 : -1;
    if (index === 0 && next === slides.length - 1) direction = -1;
    if (index === slides.length - 1 && next === 0) direction = 1;

    current.classList.remove('is-active');
    incoming.classList.add('is-active');
    index = next;
    syncBullets();

    const d = reducedMotion() ? 0.01 : SLIDE;
    slideTween?.kill();
    slideTween = gsap
      .timeline({
        defaults: { ease: 'power3.inOut' },
        onComplete: () => {
          sliding = false;
          gsap.set(current, { x: 0 });
          placeChrome();
        },
      })
      .to(current, { autoAlpha: 0, x: -OFFSET * direction, duration: d }, 0)
      .fromTo(incoming, { autoAlpha: 0, x: OFFSET * direction }, { autoAlpha: 1, x: 0, duration: d }, 0);
  }

  async function show() {
    if (open || busy) return;
    onOpen?.();
    busy = true;
    if (!built) {
      await buildPairs();
      built = true;
    }
    if (!compactShowcase()) await scrollToSection(section);
    setDevice('mobile', { animate: false });
    open = true;
    section.classList.add('is-showcase');
    onSync?.();
    syncLabels();
    resetTitle();
    placeChrome();
    fadeTween?.kill();
    fadeTween = gsap
      .timeline()
      .to(inner, { autoAlpha: 0, y: -24, duration: duration() * 0.78, ease: 'power2.in' }, 0)
      .fromTo(
        showcase,
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: duration(), ease: 'expo.out' },
        reducedMotion() ? 0 : duration() * 0.7
      );
    await fadeTween;
    revealTitle();
    busy = false;
  }

  async function hide() {
    if (!open) return;
    busy = true;
    slideTween?.kill();
    fadeTween?.kill();
    titleTween?.kill();
    deviceTween?.kill();
    sliding = false;
    fadeTween = gsap
      .timeline()
      .to(showcase, { autoAlpha: 0, y: 24, duration: duration() * 0.78, ease: 'power2.in' }, 0)
      .to(inner, { autoAlpha: 1, y: 0, duration: duration(), ease: 'expo.out' }, reducedMotion() ? 0 : duration() * 0.7);
    await fadeTween;
    resetTitle();
    open = false;
    section.classList.remove('is-showcase');
    onSync?.();
    syncLabels();
    busy = false;
  }

  let swipeX = 0;
  let swipeY = 0;
  let swipeId = null;
  let swipeLocked = false;

  function finishSwipe(event) {
    if (swipeId == null || event.pointerId !== swipeId) return;
    const dx = event.clientX - swipeX;
    const dy = event.clientY - swipeY;
    const locked = swipeLocked;
    swipeId = null;
    swipeLocked = false;
    if (locked) return;
    if (Math.abs(dx) < SWIPE || Math.abs(dx) <= Math.abs(dy)) return;
    goTo(index + (dx < 0 ? 1 : -1));
  }

  pairsRoot.addEventListener('pointerdown', (event) => {
    if (!open || !compactShowcase() || slides.length <= 1) return;
    if (!event.isPrimary || event.target.closest('button')) return;
    swipeId = event.pointerId;
    swipeLocked = false;
    swipeX = event.clientX;
    swipeY = event.clientY;
    pairsRoot.setPointerCapture?.(event.pointerId);
  });

  pairsRoot.addEventListener('pointermove', (event) => {
    if (swipeId == null || event.pointerId !== swipeId || swipeLocked) return;
    const dx = event.clientX - swipeX;
    const dy = event.clientY - swipeY;
    if (Math.abs(dx) < SWIPE || Math.abs(dx) <= Math.abs(dy)) return;
    swipeLocked = true;
    goTo(index + (dx < 0 ? 1 : -1));
  });

  pairsRoot.addEventListener('pointerup', finishSwipe);
  pairsRoot.addEventListener('pointercancel', finishSwipe);

  moreBtn.addEventListener('click', () => show());
  closeBtn.addEventListener('click', () => hide());
  prevBtn?.addEventListener('click', () => goTo(index - 1));
  nextBtn?.addEventListener('click', () => goTo(index + 1));
  deviceBtn?.addEventListener('click', () => {
    if (deviceTween?.isActive?.()) return;
    setDevice(device === 'mobile' ? 'desktop' : 'mobile', { animate: true });
  });
  bulletsRoot?.addEventListener('click', (event) => {
    const bullet = event.target.closest('[data-bullet-index]');
    if (bullet) goTo(Number(bullet.dataset.bulletIndex));
  });

  onLocaleChange(() => {
    syncLabels();
    if (built) buildBullets();
  });
  syncLabels();

  window.addEventListener('resize', () => {
    if (!open) return;
    placeChrome();
    setDevice(device, { animate: false });
  });

  return {
    isOpen: () => open,
    close: hide,
    prev: () => goTo(index - 1),
    next: () => goTo(index + 1),
  };
}

export function initProjectShowcases() {
  const instances = [];
  const body = document.body;
  let lockY = 0;
  let locked = false;

  const syncOpen = () => {
    const anyOpen = instances.some((item) => item.isOpen());
    document.documentElement.classList.toggle('is-showcase-open', anyOpen);

    if (anyOpen && !locked) {
      lockY = window.scrollY;
      locked = true;
      body.style.position = 'fixed';
      body.style.top = `-${lockY}px`;
      body.style.left = '0';
      body.style.right = '0';
      body.style.width = '100%';
    } else if (!anyOpen && locked) {
      locked = false;
      body.style.position = '';
      body.style.top = '';
      body.style.left = '';
      body.style.right = '';
      body.style.width = '';
      window.scrollTo(0, lockY);
    }
  };

  document.querySelectorAll('[data-project-id]').forEach((section) => {
    const showcase = createShowcase(section, {
      onOpen: () => {
        instances.forEach((item) => {
          if (item.isOpen()) item.close();
        });
      },
      onSync: syncOpen,
    });
    if (showcase) instances.push(showcase);
  });

  document.addEventListener('keydown', (event) => {
    const active = instances.find((item) => item.isOpen());
    if (!active) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      active.close();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      active.prev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      active.next();
    }
  });
}
