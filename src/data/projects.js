/**
 * Hasta 10 trabajos.
 * cover: null | string (URL imagen card)
 * gallery: [] — carousel desktop del modal (default)
 * galleryMobile: [] — carousel mobile (opcional; si vacío, se oculta el switch)
 * summary: texto del modal
 */
const TEST_GALLERY = ['/projects/mac.webp', '/projects/iphone.webp'];

export const projects = [
  {
    id: 'p01',
    title: 'GymApp',
    role: 'Diseño & desarrollo',
    year: '2025',
    url: null,
    cover: '/projects/gymapp/thumbnail-p1.webp',
    gallery: [
      '/projects/gymapp/gymapp-desktop-1.webp',
      '/projects/gymapp/gymapp-desktop-2.webp',
      '/projects/gymapp/gymapp-desktop-3.webp',
    ],
    galleryMobile: [
      '/projects/gymapp/gymapp-mobile-1.webp',
      '/projects/gymapp/gymapp-mobile-2.webp',
    ],
    summary:
      'Rediseño completo de una experiencia web orientada a conversión. Defini sistema visual, componentes y motion sutil; luego lo implementé en front con foco en performance, accesibilidad y un flujo de lectura claro desde el primer viewport.',
  },
  {
    id: 'p02',
    title: 'Proyecto dos',
    role: 'UI / front-end',
    year: '2025',
    url: null,
    cover: null,
    gallery: [...TEST_GALLERY],
    galleryMobile: [],
    summary:
      'Interfaz de producto para un dashboard denso. Prioricé jerarquía tipográfica, estados vacíos útiles y microinteracciones que confirman acciones sin distraer. El resultado es una UI más rápida de escanear y más segura de usar bajo presión.',
  },
  {
    id: 'p03',
    title: 'Proyecto tres',
    role: 'Diseño web',
    year: '2024',
    url: null,
    cover: null,
    gallery: [...TEST_GALLERY],
    galleryMobile: [],
    summary:
      'Sitio editorial one-page con narrativa por secciones. El diseño equilibra marca fuerte y contenido extensible: tipografía expresiva, ritmo vertical controlado y una grilla que aguanta crecimiento sin perder el carácter de la pieza.',
  },
  {
    id: 'p04',
    title: 'Proyecto cuatro',
    role: 'Desarrollo',
    year: '2024',
    url: null,
    cover: null,
    gallery: [...TEST_GALLERY],
    galleryMobile: [],
    summary:
      'Implementación front de un case study interactivo. Monté animaciones con timelines coordinados, cuidando reduced-motion y peso de assets. El objetivo era que el motion refuerce el relato del producto, no que compita con él.',
  },
  {
    id: 'p05',
    title: 'Proyecto cinco',
    role: 'Diseño & motion',
    year: '2024',
    url: null,
    cover: null,
    gallery: [...TEST_GALLERY],
    galleryMobile: [],
    summary:
      'Campaña landing con hero tipográfico y transición entre estados de producto. Diseñé dirección de arte y prototipé las secuencias clave antes de producción, para alinear stakeholders alrededor del feeling final desde temprano.',
  },
  {
    id: 'p06',
    title: 'Proyecto seis',
    role: 'Diseño & motion',
    year: '2024',
    url: null,
    cover: null,
    gallery: [...TEST_GALLERY],
    galleryMobile: [],
    summary:
      'Exploración de identidad digital para una marca de servicios creativos. Combiné sistema de color, type pairing y un set de motion tokens reutilizables, de modo que el sitio se sienta propio sin depender de efectos genéricos.',
  },
];
