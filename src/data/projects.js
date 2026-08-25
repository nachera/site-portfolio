/**
 * Hasta 10 trabajos.
 * cover: null | string (URL imagen card)
 * gallery: [] — carousel desktop del modal (default)
 * galleryMobile: [] — carousel mobile (opcional; si vacío, se oculta el switch)
 * modalGradient: CSS gradient del fondo del carousel (por proyecto)
 * url: null | string — link externo bajo el summary del modal
 */
const TEST_GALLERY = ['/projects/mac.webp', '/projects/iphone.webp'];
const FALLBACK_MODAL_GRADIENT =
  'radial-gradient(rgb(255, 219, 131), rgb(99 77 35))';

export const projects = [
  {
    id: 'p01',
    title: 'GymApp',
    role: 'Product Landing Page',
    year: '2026',
    url: null,
    cover: '/projects/img/gymapp/gymapp-desktop-1.webp',
    gallery: [
      '/projects/img/gymapp/gymapp-desktop-1.webp',
      '/projects/img/gymapp/gymapp-desktop-2.webp',
      '/projects/img/gymapp/gymapp-desktop-3.webp',
      '/projects/img/gymapp/gymapp-desktop-4.webp',
      '/projects/img/gymapp/gymapp-desktop-5.webp'
    ],
    galleryMobile: [
      '/projects/img/gymapp/gymapp-mobile-1.webp',
      '/projects/img/gymapp/gymapp-mobile-2.webp',
      '/projects/img/gymapp/gymapp-mobile-3.webp',
      '/projects/img/gymapp/gymapp-mobile-4.webp',
      '/projects/img/gymapp/gymapp-mobile-5.webp'
    ],
    modalGradient: 'radial-gradient(rgb(255 237 194), rgb(255 203 141))',
    summary:
      'Trabajo realizado de manera independiente para GymApp, una aplicación de gestión de gimnasios. \n Consistió en el diseño e implementación de una Landing page institucional moderna y full responsive. \n Como punto de partida diseñé un mockup en **Figma**, seguido de un prototipo con componentes interactivos utilizando una paleta de colores acordes a la marca. \n Luego pasé a implementar el sitio utilizando **HTML**, **CSS** y **JavaScript**.',
  },
  {
    id: 'p02',
    title: 'AwaCommerce',
    role: 'E-commerce',
    year: '2025',
    url: 'https://demo.awacommerce.com/',
    cover: '/projects/img/awacommerce/awacommerce-desktop-1.webp',
    gallery: [
      '/projects/img/awacommerce/awacommerce-desktop-1.webp',
      '/projects/img/awacommerce/awacommerce-desktop-2.webp',
      '/projects/img/awacommerce/awacommerce-desktop-3.webp',
      '/projects/img/awacommerce/awacommerce-desktop-4.webp'
    ],
    galleryMobile: [
      '/projects/img/awacommerce/awacommerce-mobile-1.webp',
      '/projects/img/awacommerce/awacommerce-mobile-2.webp',
      '/projects/img/awacommerce/awacommerce-mobile-3.webp',
      '/projects/img/awacommerce/awacommerce-mobile-4.webp'
    ],
    modalGradient: 'radial-gradient(rgb(223 252 255), rgb(110 204 229))',
    summary:
      'Awacommerce es una plataforma de e-commerce diseñada y desarrollada desde cero para Awalabs, utiliza **Netsuite** como backend y **React** como frontend. \n Como parte del equipo de desarrollo, estuve a cargo del diseño integral del producto así como de gran parte de su implementación.',
  },
  {
    id: 'p03',
    title: 'Matter surfaces',
    role: 'Diseño web',
    year: '2024',
    url: null,
    cover: '/projects/img/matter/matter-desktop-1.webp',
    gallery: [
      '/projects/img/matter/matter-desktop-1.webp',
      '/projects/img/matter/matter-desktop-2.webp',
      '/projects/img/matter/matter-desktop-3.webp',
      '/projects/img/matter/matter-desktop-4.webp',
      '/projects/img/matter/matter-desktop-5.webp',
    ],
    galleryMobile: [
      '/projects/img/matter/matter-mobile-1.webp',
      '/projects/img/matter/matter-mobile-2.webp',
      '/projects/img/matter/matter-mobile-3.webp',
      '/projects/img/matter/matter-mobile-4.webp',
      '/projects/img/matter/matter-mobile-5.webp',

    ],
    modalGradient: 'radial-gradient(rgb(255 255 255), rgb(237 207 91))',
    summary:
      'Sitio editorial one-page con narrativa por secciones. El diseño equilibra marca fuerte y contenido extensible: tipografía expresiva, ritmo vertical controlado y una grilla que aguanta crecimiento sin perder el carácter de la pieza.',
  },
  {
    id: 'p04',
    title: 'Applejack',
    role: 'Desarrollo',
    year: '2024',
    url: null,
    cover: '/projects/img/applejack/applejack-desktop-1.webp',
    gallery: [
      '/projects/img/applejack/applejack-desktop-1.webp',
      '/projects/img/applejack/applejack-desktop-2.webp',
      '/projects/img/applejack/applejack-desktop-3.webp',
      '/projects/img/applejack/applejack-desktop-4.webp',
    ],
    galleryMobile: [
      '/projects/img/applejack/applejack-mobile-1.webp',
      '/projects/img/applejack/applejack-mobile-2.webp',
      '/projects/img/applejack/applejack-mobile-3.webp',
      '/projects/img/applejack/applejack-mobile-4.webp',
    ],
    modalGradient: 'radial-gradient(rgb(255 232 232), rgb(255 167 167))',
    summary:
      'Implementación front de un case study interactivo. Monté animaciones con timelines coordinados, cuidando reduced-motion y peso de assets. El objetivo era que el motion refuerce el relato del producto, no que compita con él.',
  },
  {
    id: 'p05',
    title: 'Artemisa',
    role: 'UX & motion',
    year: '2024',
    url: null,
    cover: '/projects/img/artemisa/artemisa-desktop-1.webp',
    gallery: [
      '/projects/img/artemisa/artemisa-desktop-1.webp',
      '/projects/img/artemisa/artemisa-desktop-2.webp',
      '/projects/img/artemisa/artemisa-desktop-3.webp',
      '/projects/img/artemisa/artemisa-desktop-4.webp',

    ],
    galleryMobile: [
      '/projects/img/artemisa/artemisa-mobile-1.webp',
      '/projects/img/artemisa/artemisa-mobile-2.webp',
      '/projects/img/artemisa/artemisa-mobile-3.webp',
      '/projects/img/artemisa/artemisa-mobile-4.webp',

    ],
    modalGradient: 'radial-gradient(rgb(242 255 252), rgb(125 210 203))',
    summary:
      'Campaña landing con hero tipográfico y transición entre estados de producto. Diseñé dirección de arte y prototipé las secuencias clave antes de producción, para alinear stakeholders alrededor del feeling final desde temprano.',
  },
  {
    id: 'p06',
    title: 'Seguros App',
    role: 'Product Website',
    year: '2026',
    url: 'https://segurosapp.com/',
    cover: '/projects/img/segurosapp/segurosapp-desktop-1.webp',
    gallery: [
      '/projects/img/segurosapp/segurosapp-desktop-1.webp',
      '/projects/img/segurosapp/segurosapp-desktop-2.webp',
    ],
    galleryMobile: [
      '/projects/segurosapp/segurosapp-mobile-1.webp',
      '/projects/segurosapp/segurosapp-mobile-2.webp'
    ],
    modalGradient: 'radial-gradient(rgb(215 236 255), rgb(143 194 240))',
    summary:
      'Exploración de identidad digital para una marca de servicios creativos. Combiné sistema de color, type pairing y un set de motion tokens reutilizables, de modo que el sitio se sienta propio sin depender de efectos genéricos.',
  },
];
