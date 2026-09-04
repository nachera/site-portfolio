/**
 * Hasta 10 trabajos.
 * cover: null | string (URL imagen card)
 * gallery: [] — carousel desktop del modal (default)
 * galleryMobile: [] — carousel mobile (opcional; si vacío, se oculta el switch)
 * modalGradient: CSS gradient del fondo del carousel (por proyecto)
 * url: null | string — link externo bajo el summary del modal
 * role / summary: string o { es, en }
 */
const FALLBACK_MODAL_GRADIENT =
  'radial-gradient(rgb(255, 219, 131), rgb(99 77 35))';

export const projects = [
  {
    id: 'p01',
    title: 'GymApp',
    role: 'Product Landing Page',
    year: '',
    url: 'https://gymapp.live',
    cover: '/projects/img/gymapp/gymapp-desktop-1.webp',
    gallery: [
      '/projects/img/gymapp/gymapp-desktop-1.webp',
      '/projects/img/gymapp/gymapp-desktop-2.webp',
      '/projects/img/gymapp/gymapp-desktop-3.webp',
      '/projects/img/gymapp/gymapp-desktop-4.webp',
      '/projects/img/gymapp/gymapp-desktop-5.webp',
    ],
    galleryMobile: [
      '/projects/img/gymapp/gymapp-mobile-1.webp',
      '/projects/img/gymapp/gymapp-mobile-2.webp',
      '/projects/img/gymapp/gymapp-mobile-3.webp',
      '/projects/img/gymapp/gymapp-mobile-4.webp',
      '/projects/img/gymapp/gymapp-mobile-5.webp',
    ],
    modalGradient: 'radial-gradient(rgb(255 237 194), rgb(255 180 90))',
    summary: {
      es: 'Proyecto realizado de manera independiente para **GymApp**, una aplicación orientada a la gestión de gimnasios. \n Mi trabajo abarcó el **diseño UX/UI y desarrollo frontend de una landing page institucional**, con especial foco en jerarquía visual, claridad de contenidos y experiencia responsive. \n El proceso incluyó la creación de **mockups** y un **prototipo interactivo en Figma**, definiendo componentes, estilos y una paleta de colores alineada con la identidad de la marca. Finalmente, implementé la interfaz utilizando **HTML, CSS y JavaScript**.',
      en: 'Independent project for **GymApp**, an application focused on gym management. My work covered **UX/UI design and frontend development for an institutional landing page**, with a strong focus on visual hierarchy, content clarity, and responsive experience. \n The process included **mockups** and an **interactive Figma prototype**, defining components, styles, and a color palette aligned with the brand. I implemented the interface using **HTML, CSS, and JavaScript**.',
    },
  },
  {
    id: 'p02',
    title: 'AwaCommerce',
    role: 'E-commerce',
    year: '',
    url: 'https://demo.awacommerce.com',
    cover: '/projects/img/awacommerce/awacommerce-desktop-1.webp',
    gallery: [
      '/projects/img/awacommerce/awacommerce-desktop-1.webp',
      '/projects/img/awacommerce/awacommerce-desktop-2.webp',
      '/projects/img/awacommerce/awacommerce-desktop-3.webp',
      '/projects/img/awacommerce/awacommerce-desktop-4.webp',
    ],
    galleryMobile: [
      '/projects/img/awacommerce/awacommerce-mobile-1.webp',
      '/projects/img/awacommerce/awacommerce-mobile-2.webp',
      '/projects/img/awacommerce/awacommerce-mobile-3.webp',
      '/projects/img/awacommerce/awacommerce-mobile-4.webp',
    ],
    modalGradient: 'radial-gradient(rgb(223 252 255), rgb(110 204 229))',
    summary: {
      es: '**Awacommerce** es una plataforma de e-commerce diseñada y desarrollada desde cero para **Awalabs**, empresa en la que trabajé durante más de 7 años. Utiliza **NetSuite** como backend y **React** para el desarrollo del frontend. \n Tuve a mi cargo el **diseño integral del producto**, definiendo su estructura, flujos e interfaces y desarrollando los **wireframes y mockups** de la plataforma. También participé activamente en su implementación frontend, llevando los diseños a una interfaz funcional. \n Este proyecto fue especialmente significativo al representar mi **primer trabajo con React**, combinando por primera vez de manera integral el diseño de producto con el desarrollo frontend dentro de una plataforma creada desde cero.',
      en: '**AwaCommerce** is an e-commerce platform designed and built from the ground up for **Awalabs**, where I worked for over seven years. It uses **NetSuite** as the backend and **React** for the frontend. \n I led **end-to-end product design**, defining structure, flows, and interfaces, and created **wireframes and mockups** for the platform. I also played an active role in frontend implementation, turning designs into a working interface. \n This project marked my **first substantial work with React**, bringing product design and frontend development together on a platform built from scratch.',
    },
  },
  {
    id: 'p05',
    title: 'Artemisa',
    role: 'Institutional Website',
    year: '',
    url: 'https://artemisapde.com.uy',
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
    modalGradient: 'radial-gradient(rgb(183 255 254), rgb(0 166 152))',
    summary: {
      es: 'Artemisa es un residencial para adultos mayores para el cual desarrollé de manera independiente el **rediseño y desarrollo completo de su sitio web institucional**. \n El desafío principal fue modernizar una web existente y construir una identidad que transmitiera calidez, confianza y una sensación de cuidado, a través de una **interfaz limpia, liviana y visualmente equilibrada**. \n Como punto de partida, realicé el **diseño en Figma**, desarrollando posteriormente un **prototipo interactivo** para presentar la propuesta al cliente y realizar los ajustes necesarios a partir de su feedback. Una vez aprobada la propuesta, llevé adelante la **implementación completa del sitio**, con especial foco en **responsive design**, asegurando una experiencia consistente en diferentes dispositivos',
      en: '**Artemisa** is a senior living residence for which I independently **redesigned and fully developed the institutional website**. \n The main challenge was modernizing an existing site and building an identity that conveyed warmth, trust, and care through a **clean, light, and visually balanced interface**. \n I started with **Figma design**, then built an **interactive prototype** to present the proposal to the client and iterate based on feedback. Once approved, I handled **full site implementation** with a strong focus on **responsive design**, ensuring a consistent experience across devices.',
    },
  },
  {
    id: 'p06',
    title: 'Hammer Nutrition',
    role: 'E-commerce',
    year: '',
    url: 'https://hammernutrition.com',
    cover: '/projects/img/hammer/hammer-desktop-1.webp',
    gallery: [
      '/projects/img/hammer/hammer-desktop-1.webp',
      '/projects/img/hammer/hammer-desktop-2.webp',
      '/projects/img/hammer/hammer-desktop-3.webp',
      '/projects/img/hammer/hammer-desktop-4.webp',
      '/projects/img/hammer/hammer-desktop-5.webp',
    ],
    galleryMobile: [
      '/projects/img/hammer/hammer-mobile-1.webp',
      '/projects/img/hammer/hammer-mobile-2.webp',
      '/projects/img/hammer/hammer-mobile-3.webp',
      '/projects/img/hammer/hammer-mobile-4.webp',
      '/projects/img/hammer/hammer-mobile-5.webp',
    ],
    modalGradient: 'radial-gradient(rgb(255 141 161), rgb(206 33 48))',
    summary: {
      es: 'Como parte del equipo de **Awalabs**, participé en el **rediseño y posterior implementación** del e-commerce de **Hammer Nutrition**, empresa estadounidense especializada en productos de nutrición y suplementos deportivos. \n El objetivo principal del proyecto fue **actualizar visualmente** una plataforma que contaba con varios años, mejorando al mismo tiempo su estructura y experiencia de usuario. Trabajé en el diseño de la mayoría de las secciones, creando **mockups** a partir de los lineamientos visuales proporcionados por el cliente, incluyendo **colores y tipografías**. \n Uno de los principales desafíos fue el **rediseño completo de la navegación**, que incluyó la creación e implementación de un **mega menu** para organizar y facilitar el acceso a las distintas categorías y contenidos del e-commerce.',
      en: 'As part of the **Awalabs** team, I contributed to the **redesign and implementation** of the **Hammer Nutrition** e-commerce site—a US company specializing in sports nutrition and supplements. \n The goal was to **refresh the visual design** of a mature platform while improving structure and user experience. I designed most sections, creating **mockups** from client guidelines including **colors and typography**. \n A major challenge was a **full navigation redesign**, including a **mega menu** to organize categories and content across the store.',
    },
  },
  {
    id: 'p03',
    title: 'Matter surfaces',
    role: 'E-commerce',
    year: '',
    url: 'https://www.mattersurfaces.com',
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
    modalGradient: 'radial-gradient(rgb(183 183 183), rgb(131 134 131))',
    summary: {
      es: 'En 2024 me incorporé al proyecto de **Matter Surfaces**, empresa especializada en la fabricación de alfombras y tapizados, como parte del equipo de **Awalabs**. \n El e- commerce ya contaba con varios años de desarrollo y requería una actualización tanto visual como funcional. \n Comencé trabajando en el **rediseño de distintas áreas de la plataforma**, mejorando su apariencia, estructura y experiencia de usuario. \n Durante 2025 realizamos una migración completa a una nueva versión de SuiteCommerce. En esta etapa nos enfocamos especialmente en **responsive design, performance y usabilidad**. \n Mi participación abarcó desde la **concepción y diseño de interfaces hasta su implementación en frontend**, trabajando con tecnologías como **Handlebars, Sass y Backbone.js**.',
      en: 'In 2024 I joined the **Matter Surfaces** project—a company specializing in carpets and upholstery—as part of the **Awalabs** team. \n The e-commerce site had several years of development behind it and needed both visual and functional updates. \n I began by **redesigning key areas of the platform**, improving appearance, structure, and user experience. \n In 2025 we completed a full migration to a new SuiteCommerce version, with a focus on **responsive design, performance, and usability**. \n My work ranged from **interface design to frontend implementation**, using **Handlebars, Sass, and Backbone.js**.',
    },
  },
  {
    id: 'p04',
    title: 'Applejack',
    role: 'E-commerce',
    year: '',
    url: 'https://applejack.com',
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
    modalGradient: 'radial-gradient(rgb(255 230 175), rgb(226 195 124))',
    summary: {
      es: 'Como parte del equipo de **Awalabs**, participé durante varios años en la evolución del e-commerce de **Applejack**, una empresa estadounidense especializada en la venta de bebidas alcohólicas. \n La plataforma, desarrollada sobre **NetSuite / SuiteCommerce**, tenía una extensa trayectoria y requería mejoras y actualizaciones continuas. A lo largo del proyecto participé en diferentes **rediseños, mejoras visuales y desarrollo de nuevas secciones y funcionalidades**. \n Mi trabajo incluyó la creación de mockups en Figma, adaptación de diseños proporcionados por el cliente y su posterior implementación frontend. \n Fue un proyecto de largo plazo que me permitió trabajar de manera integral en diferentes etapas del producto, combinando **diseño de interfaces, UX/UI y desarrollo frontend**.',
      en: 'As part of the **Awalabs** team, I spent several years evolving the **Applejack** e-commerce site—a US retailer specializing in alcoholic beverages. \n Built on **NetSuite / SuiteCommerce**, the platform had a long history and required ongoing improvements and updates. I contributed to multiple **redesigns, visual enhancements, and new sections and features**. \n My work included Figma mockups, adapting client-provided designs, and frontend implementation. \n It was a long-term project that let me work across product stages, combining **interface design, UX/UI, and frontend development**.',
    },
  },


];

export { FALLBACK_MODAL_GRADIENT };
