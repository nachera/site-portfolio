import gsap from 'gsap';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

/**
 * Atmosphere:
 * - Quiet by default (no drift continuo)
 * - Parallax suave al mouse (pointer fino)
 * - Morph entre secciones en CSS (data-scene → left/top/size)
 */
export function initAtmosphereDrift() {
  if (reducedMotion) return;

  const root = document.querySelector('[data-atmosphere]');
  if (!root) return;

  const nodes = gsap.utils.toArray('.site-atmosphere__blob', root);
  if (!nodes.length) return;

  // Fuerzas distintas → capas de profundidad
  const strengths = [48, 72, 36, 56];

  const layers = nodes.map((el, i) => {
    gsap.set(el, { x: 0, y: 0, force3D: true });
    return { el, strength: strengths[i % strengths.length] };
  });

  const mouseTarget = { x: 0, y: 0 };
  const mouse = { x: 0, y: 0 };
  const MOUSE_LERP = 0.1;
  const LEAVE_LERP = 0.08;

  let pointerActive = false;

  const onPointerMove = (event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    if (!finePointer.matches) return;

    pointerActive = true;
    mouseTarget.x = (event.clientX / window.innerWidth - 0.5) * 2;
    mouseTarget.y = (event.clientY / window.innerHeight - 0.5) * 2;
  };

  const onPointerLeave = () => {
    pointerActive = false;
    mouseTarget.x = 0;
    mouseTarget.y = 0;
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.documentElement.addEventListener('mouseleave', onPointerLeave);

  gsap.ticker.add(() => {
    const lerp = pointerActive ? MOUSE_LERP : LEAVE_LERP;
    mouse.x += (mouseTarget.x - mouse.x) * lerp;
    mouse.y += (mouseTarget.y - mouse.y) * lerp;

    const modalOpen = document.querySelector('.project-modal.is-open');
    const damp = modalOpen ? 0.25 : 1;

    for (let i = 0; i < layers.length; i++) {
      const { el, strength } = layers[i];
      gsap.set(el, {
        x: mouse.x * strength * damp,
        y: mouse.y * strength * 0.85 * damp,
        force3D: true,
      });
    }
  });
}
