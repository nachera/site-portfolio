const SPOTLIGHT_QUERY = '.btn-ghost, .btn-primary';

function canUseSpotlight() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.matchMedia('(pointer: coarse)').matches) return false;
  return true;
}

function setSpotlightPosition(btn, clientX, clientY) {
  const rect = btn.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const x = ((clientX - rect.left) / rect.width) * 100;
  const y = ((clientY - rect.top) / rect.height) * 100;

  btn.style.setProperty('--mouse-x', `${x}%`);
  btn.style.setProperty('--mouse-y', `${y}%`);
}

function bindSpotlight(btn) {
  btn.style.setProperty('--mouse-x', '50%');
  btn.style.setProperty('--mouse-y', '50%');

  const onEnter = (event) => {
    setSpotlightPosition(btn, event.clientX, event.clientY);
    btn.classList.add('is-spotlight-active');
  };

  const onMove = (event) => {
    setSpotlightPosition(btn, event.clientX, event.clientY);
  };

  const onLeave = () => {
    btn.classList.remove('is-spotlight-active');
  };

  btn.addEventListener('mouseenter', onEnter);
  btn.addEventListener('mousemove', onMove);
  btn.addEventListener('mouseleave', onLeave);
}

export function initGhostButtonSpotlight() {
  if (!canUseSpotlight()) return;

  document.querySelectorAll(SPOTLIGHT_QUERY).forEach(bindSpotlight);
}
