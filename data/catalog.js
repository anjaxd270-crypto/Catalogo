
/*
 * CATÁLOGO DEL CURSO DE ELECTIVO 6
 * ISPP "JUAN ENRIQUE PESTALOZZI"
 * Programa de Estudios: Educación Inicial
 * Ciclo VIII - 2026
 *
 * Organización:
 * Portada, Presentación, Trabajos del módulo y Página final.
 */

window.CATALOGO_DATA = {
  settings: {
    title: 'Catálogo del Curso de Electivo 6',
    pageRatio: 0.707,
    flipDuration: 700
  },

  categories: [
    { id: 'portada', title: 'Portada', order: 1, world: 'valle' },
    { id: 'presentacion', title: 'Presentación', order: 2, world: 'valle' },
    { id: 'trabajos', title: 'Trabajos del módulo de Electivo 6', order: 3, world: 'montanas' },
    { id: 'final', title: 'Reflexión y cierre', order: 4, world: 'castillo' }
  ],

  resources: [

    {
      id: 'portada-img',
      type: 'image',
      title: 'Ilustración de portada',
      src: 'assets/images/portada/bosque-magico.png'
    },

    /* INFOGRAFÍAS */
    ...Array.from({ length: 11 }, (_, i) => ({
      id: `infografia-${i + 1}`,
      type: 'image',
      title: `Infografía ${i + 1}`,
      src: `assets/images/infografias/infografia${i + 1}.jpeg`
    })),

    /* ORGANIZADORES VISUALES */
    ...Array.from({ length: 10 }, (_, i) => ({
      id: `organizador-${i + 1}`,
      type: 'image',
      title: `Organizador ${i + 1}`,
      src: `assets/images/organizadores/organizador${i + 1}.jpeg`
    })),

    /* VIDEOS */
    ...Array.from({ length: 7 }, (_, i) => ({
      id: `video-${i + 1}`,
      type: 'video',
      title: `Video ${i + 1}`,
      src: `assets/images/videos/videos${i + 1}.mp4`
    })),

    /* PODCASTS */
    {
      id: 'podcast-1',
      type: 'video',
      title: 'Podcast 1',
      src: 'assets/images/videos/podcast1.mp4'
    },
    {
      id: 'podcast-2',
      type: 'video',
      title: 'Podcast 2',
      src: 'assets/images/videos/podcast2.mp4'
    },

    /* RECURSOS DE CANVA Y OTRAS PLATAFORMAS */
    {
      id: 'canva-1',
      type: 'link',
      title: 'Recurso Canva 1',
      url: 'https://www.canva.com/design/DAHdkv3OSzM/WDzI-ri_koCayyx5GCzrUw/view',
      publicUrl: 'https://canva.link/d9jdg7e1o8t993o',
      embedUrl: 'https://www.canva.com/design/DAHdkv3OSzM/WDzI-ri_koCayyx5GCzrUw/view?embed'
    },

    {
      id: 'canva-2',
      type: 'link',
      title: 'Recurso Canva 2',
      url: 'https://www.canva.com/design/DAHdkmNhWgU/UuKxJinE_gBdifk0ucstag/view',
      publicUrl: 'https://canva.link/0knfhf3uxubae5e',
      embedUrl: 'https://www.canva.com/design/DAHdkmNhWgU/UuKxJinE_gBdifk0ucstag/view?embed'
    },

    {
      id: 'canva-3',
      type: 'link',
      title: 'Recurso Canva 3',
      url: 'https://www.canva.com/design/DAHdkhfrq7o/Df422899ec5f1zLpDoPKPQ/view',
      publicUrl: 'https://canva.link/cesvrql4hq8qq5l',
      embedUrl: 'https://www.canva.com/design/DAHdkhfrq7o/Df422899ec5f1zLpDoPKPQ/view?embed'
    },

    {
      id: 'canva-4',
      type: 'link',
      title: 'MATERIALES EDUCATIVOS',
      url: 'https://www.canva.com/design/DAHdkwnqMGQ/fBfY0gJEmeVoWZ7J6mHQVw/view',
      publicUrl: 'https://canva.link/2q897wpf59nlvw3',
      embedUrl: 'https://www.canva.com/design/DAHdkwnqMGQ/fBfY0gJEmeVoWZ7J6mHQVw/view?embed'
    },


    {
      id: 'canva-5',
      type: 'link',
      title: 'PRESENTACIÓN DE POWERPOINT',
      url: 'https://www.canva.com/design/DAHdk1LA8a8/YsejLD3QMql6sPZNEeWHOw/view',
      publicUrl: 'https://canva.link/rpz5htets4ntw2w',
      embedUrl: 'https://www.canva.com/design/DAHdk1LA8a8/YsejLD3QMql6sPZNEeWHOw/view?embed'
    },


 
    {
      id: 'canva-6',
      type: 'link',
      title: 'PODCAST EN LOS NIÑOS DE EDUCACIÓN INICIAL',
      url: 'https://www.canva.com/design/DAHdk3R7il8/kR6dJDqEXrcTRpiPxlXDYQ/view',
      publicUrl: 'https://canva.link/7mgikqhlhnr9zhd',
      embedUrl: 'https://www.canva.com/design/DAHdk3R7il8/kR6dJDqEXrcTRpiPxlXDYQ/view?embed'
    },

    
    {
      id: 'canva-7',
      type: 'link',
      title: 'EVA',
      url: 'https://www.canva.com/design/DAHdk3wMmv0/Ou5Kojnyn7R7neNJg8qUyA/view',
      publicUrl: 'https://canva.link/3zorpcmkzklqd51',
      embedUrl: 'https://www.canva.com/design/DAHdk3wMmv0/Ou5Kojnyn7R7neNJg8qUyA/view?embed'
    },

    
    {
      id: 'canva-8',
      type: 'link',
      title: 'Cuento infantil ilustrado: El conejito que no sabía saltar',
      url: 'https://www.canva.com/design/DAHdivYDn5I/fjWJtx3nbBR7xUv9-y93lQ/view',
      publicUrl: 'https://canva.link/3c6xad9eton8s9s',
      embedUrl: 'https://www.canva.com/design/DAHdivYDn5I/fjWJtx3nbBR7xUv9-y93lQ/view?embed'
    },

    {
      id: 'genially-1',
      type: 'link',
      title: 'Recurso interactivo Genially',
      url: 'https://view.genially.com/6b1d8e6661b887e7e4b132b0'
    },
  
    {
      id: 'maypop-1',
      type: 'link',
      title: 'Recurso interactivo Maypop',
      url: 'https://maypop.ai/app/92775ab6-9c97-495e-8d07-61a00120c10f?ref=fnkm8bta'
    },
    {
      id: 'canva-12',
      type: 'link',
      title: 'Recurso Canva 12',
      url: 'https://canva.link/qak0cwij6uor8o9'
    },
    {
      id: 'canva-13',
      type: 'link',
      title: 'Recurso Canva 13',
      url: 'https://canva.link/rm3wn87r4ipbfma'
    },
    {
      id: 'ixl-1',
      type: 'link',
      title: 'IXL - Contar hasta 3',
      url: 'https://share.google/AfLY61b78D1wZSW3y'
    },
    {
      id: 'canva-14',
      type: 'link',
      title: 'Recurso Canva 14',
      url: 'https://canva.link/f2u7ju3qp0qmauq'
    },
   {
      id: 'canva-11',
      type: 'link',
      title: 'Aventuras aprendiendo',
      src: 'assets/images/juego/aventuras_aprendiendo.html'
    },

    /* JUEGOS EDUCATIVOS */ 
    {
      id: 'isla-magica',
      type: 'link',
      title: 'La Isla de los Pequeños Genios',
      src: 'assets/images/juego/index (2).html'
    },

    {
      id: 'juego-rimas',
      type: 'link',
      title: 'Juego: Rimando',
      url: 'https://juegos.planetapreescolar.com.mx/rimando/'
    },
    {
      id: 'juego-peces',
      type: 'link',
      title: 'Juego: Contando peces',
      url: 'https://juegos.planetapreescolar.com.mx/contando-peces/'
    },
    {
      id: 'juego-memoria',
      type: 'link',
      title: 'Juego: Memoria visual',
      url: 'https://juegos.planetapreescolar.com.mx/memoria-visual/'
    },
    
    {
      id: 'canva-15',
      type: 'link',
      title: 'La tiendita de los números mágicos',
      url: 'https://www.canva.com/design/DAHdKYo4gUM/OsuTRNtokOWO04JGkjJmDw/view',
      publicUrl: 'https://canva.link/oitf39xhejypvnx',
      embedUrl: 'https://www.canva.com/design/DAHdKYo4gUM/OsuTRNtokOWO04JGkjJmDw/view?embed'
    },

  ],

  products: [],

  pages: [

    /* 1. PORTADA */
    {
      id: 'portada',
      category: 'portada',
      world: 'valle',
      order: 1,
      title: 'Portada',
      blocks: [
        {
          type: 'cover',
          resource: 'portada-img',
          // institution: 'ISPP “JUAN ENRIQUE PESTALOZZI”',
          // program: 'PROGRAMA DE ESTUDIOS: EDUCACIÓN INICIAL',
          // cycle: 'VIII',
          // year: '2026',
          // title: 'CATÁLOGO DEL CURSO DE ELECTIVO 6',
          // phrase: 'CREATIVIDAD, EXPERIENCIAS Y APRENDIZAJES'
        }
      ]
    },

    /* 2. PRESENTACIÓN */
    {
      id: 'presentacion',
      category: 'presentacion',
      world: 'valle',
      order: 1,
      title: 'Presentación',
      blocks: [
        {
          type: 'label',
          text: 'PRESENTACIÓN'
        },
        {
          type: 'heading',
          text: 'Una recopilación de experiencias y aprendizajes'
        },
        {
          type: 'text',
          text: 'El presente catálogo reúne los trabajos, materiales y recursos educativos elaborados durante el desarrollo del módulo de Electivo 6 del Programa de Estudios de Educación Inicial del ISPP “Juan Enrique Pestalozzi”.'
        },
        {
          type: 'heading',
          text: 'Propósito del catálogo'
        },
        {
          type: 'text',
          text: 'Dar a conocer las actividades y producciones desarrolladas durante el módulo, recopilando evidencias del trabajo realizado y mostrando los recursos educativos elaborados y utilizados a lo largo del proceso de aprendizaje.'
        },
        {
          type: 'highlight',
          text: 'Cada trabajo representa una experiencia, un esfuerzo y una oportunidad para fortalecer nuestra formación profesional.'
        }
      ]
    },

    /* 3. TRABAJOS DEL MÓDULO */
    {
      id: 'trabajos-intro',
      category: 'trabajos',
      world: 'bosque',
      order: 1,
      title: 'Trabajos del módulo de Electivo 6',
      blocks: [
        {
          type: 'label',
          text: 'EVIDENCIAS ACADÉMICAS'
        },
        {
          type: 'heading',
          text: 'Trabajos del módulo de Electivo 6'
        },
        {
          type: 'text',
          text: 'En esta sección se presentan las diferentes evidencias y producciones desarrolladas durante el módulo, incluyendo recursos visuales, materiales educativos y propuestas digitales.'
        },
        {
          type: 'highlight',
          text: 'Una muestra del trabajo, la creatividad y los aprendizajes construidos durante nuestra formación.'
        }
      ]
    },

    /* INFOGRAFÍAS */
    {
      id: 'infografias-1',
      category: 'trabajos',
      world: 'montanas',
      order: 2,
      title: 'Infografías',
      blocks: [
        {
          type: 'subtitle',
          text: 'Representación visual de información y contenidos educativos.'
        },
        {
          type: 'gallery',
          resources: [
            'infografia-1',
            'infografia-2',
            'infografia-3',
            'infografia-4',
            'infografia-5',
            'infografia-6'
          ]
        }
      ]
    },

    {
      id: 'infografias-2',
      category: 'trabajos',
      world: 'montanas',
      order: 3,
      title: 'Infografías',
      blocks: [
        {
          type: 'subtitle',
          text: 'Continuación de la colección de infografías elaboradas.'
        },
        {
          type: 'gallery',
          resources: [
            'infografia-7',
            'infografia-8',
            'infografia-9',
            'infografia-10',
            'infografia-11'
          ]
        }
      ]
    },

    /* ORGANIZADORES VISUALES */
    {
      id: 'organizadores-1',
      category: 'trabajos',
      world: 'montanas',
      order: 4,
      title: 'Organizadores visuales',
      blocks: [
        {
          type: 'subtitle',
          text: 'Organización y representación de ideas y conocimientos.'
        },
        {
          type: 'gallery',
          resources: [
            'organizador-1',
            'organizador-2',
            'organizador-3',
            'organizador-4',
            'organizador-5'
          ]
        }
      ]
    },

    {
      id: 'organizadores-2',
      category: 'trabajos',
      world: 'montanas',
      order: 5,
      title: 'Organizadores visuales',
      blocks: [
        {
          type: 'subtitle',
          text: 'Segunda colección de organizadores visuales.'
        },
        {
          type: 'gallery',
          resources: [
            'organizador-6',
            'organizador-7',
            'organizador-8',
            'organizador-9',
            'organizador-10'
          ]
        }
      ]
    },

    /* VIDEOS */
    {
      id: 'videos-1',
      category: 'trabajos',
      world: 'islas',
      order: 6,
      title: 'Producciones audiovisuales',
      blocks: [
        {
          type: 'subtitle',
          text: 'Videos elaborados como parte de las actividades del módulo.'
        },
        { type: 'video', resource: 'video-1' },
        { type: 'video', resource: 'video-2' },
        { type: 'video', resource: 'video-3' }
      ]
    },

    {
      id: 'videos-2',
      category: 'trabajos',
      world: 'islas',
      order: 7,
      title: 'Producciones audiovisuales',
      blocks: [
        {
          type: 'subtitle',
          text: 'Continuación de las evidencias audiovisuales.'
        },
        { type: 'video', resource: 'video-4' },
        { type: 'video', resource: 'video-5' }
      ]
    },

    {
      id: 'videos-3',
      category: 'trabajos',
      world: 'islas',
      order: 8,
      title: 'Producciones audiovisuales',
      blocks: [
        {
          type: 'subtitle',
          text: 'Últimos videos de la colección audiovisual.'
        },
        { type: 'video', resource: 'video-6' },
        { type: 'video', resource: 'video-7' }
      ]
    },

    /* PODCASTS */
    {
      id: 'podcasts',
      category: 'trabajos',
      world: 'islas',
      order: 9,
      title: 'Podcasts',
      blocks: [
        {
          type: 'subtitle',
          text: 'Producciones de audio y contenido educativo.'
        },
        { type: 'video', resource: 'podcast-1' },
        { type: 'video', resource: 'podcast-2' }
      ]
    },

    /* RECURSOS DIGITALES */
    {
      id: 'recursos-canva-1',
      category: 'trabajos',
      world: 'islas',
      order: 10,
      title: 'Materiales y recursos digitales',
      blocks: [
        {
          type: 'subtitle',
          text: 'Recursos digitales elaborados para las actividades educativas.'
        },
        { type: 'resource', resource: 'canva-1' },
        { type: 'resource', resource: 'canva-2' },
        { type: 'resource', resource: 'canva-3' },
        { type: 'resource', resource: 'canva-4' },
        { type: 'resource', resource: 'canva-5' }
      ]
    },

    {
      id: 'recursos-canva-2',
      category: 'trabajos',
      world: 'islas',
      order: 11,
      title: 'Materiales y recursos digitales',
      blocks: [
        {
          type: 'subtitle',
          text: 'Continuación de los materiales y producciones digitales.'
        },
        { type: 'resource', resource: 'canva-6' },
        { type: 'resource', resource: 'canva-7' },
        { type: 'resource', resource: 'canva-8' },
        // { type: 'resource', resource: 'canva-9' },
        // { type: 'resource', resource: 'canva-10' }
      ]
    },

    {
      id: 'recursos-canva-3',
      category: 'trabajos',
      world: 'islas',
      order: 12,
      title: 'Recursos interactivos',
      blocks: [
        {
          type: 'subtitle',
          text: 'Herramientas y propuestas digitales complementarias.'
        },
        { type: 'resource', resource: 'genially-1' },
        { type: 'resource', resource: 'canva-15' },
        { type: 'resource', resource: 'canva-11' },
        { type: 'resource', resource: 'maypop-1' },
        { type: 'resource', resource: 'canva-12' },
        { type: 'resource', resource: 'canva-13' },
        { type: 'resource', resource: 'canva-14' }
        
      ]
    },

   
/* JUEGOS Y MATERIALES INTERACTIVOS */
    {
      id: 'juegos-educativos',
      category: 'trabajos',
      world: 'islas',
      order: 13,
      title: 'Materiales educativos interactivos',
      blocks: [
        {
          type: 'subtitle',
          text: 'Actividades digitales que promueven la participación y el aprendizaje.'
        },

        {
          type: 'activity',
          title: 'La Isla de los Pequeños Genios',
          description: 'Una aventura educativa para aprender jugando y descubrir nuevas actividades.'
        },
        {
          type: 'resource',
          resource: 'isla-magica'
        },

        {
          type: 'activity',
          title: 'Contando peces',
          description: 'Actividad interactiva para desarrollar habilidades de conteo.'
        },
        {
          type: 'resource',
          resource: 'juego-peces'
        },

        {
          type: 'activity',
          title: 'Memoria visual',
          description: 'Juego para estimular la observación y la memoria.'
        },
        {
          type: 'resource',
          resource: 'juego-memoria'
        },

        {
          type: 'activity',
          title: 'Rimando',
          description: 'Actividad para explorar palabras y sonidos.'
        },
        {
          type: 'resource',
          resource: 'juego-rimas'
        },

        {
          type: 'activity',
          title: 'Contar hasta 3',
          description: 'Recurso interactivo para practicar el conteo.'
        },
        {
          type: 'resource',
          resource: 'ixl-1'
        }
      ]
    },

    /* 4. PÁGINA FINAL: REFLEXIÓN */
    {
      id: 'reflexion',
      category: 'final',
      world: 'castillo',
      order: 1,
      title: 'Reflexión sobre los aprendizajes',
      blocks: [
        {
          type: 'label',
          text: 'REFLEXIÓN FINAL'
        },
        {
          type: 'heading',
          text: 'Experiencias que fortalecen nuestra formación'
        },
        {
          type: 'text',
          text: 'El desarrollo de las actividades del módulo de Electivo 6 nos permitió elaborar diferentes materiales, organizar información y explorar recursos digitales que contribuyen a nuestra formación como futuras docentes de Educación Inicial.'
        },
        {
          type: 'highlight',
          text: 'Cada experiencia desarrollada nos deja nuevos conocimientos y herramientas para nuestra futura práctica educativa.'
        }
      ]
    },

    /* CONCLUSIONES */
    {
      id: 'conclusiones',
      category: 'final',
      world: 'castillo',
      order: 2,
      title: 'Conclusiones',
      blocks: [
        {
          type: 'heading',
          text: 'Conclusiones'
        },
        {
          type: 'text',
          text: 'La elaboración de los trabajos permitió fortalecer nuestras habilidades para diseñar y organizar materiales educativos, comunicar información y utilizar herramientas digitales.'
        },
        {
          type: 'text',
          text: 'Asimismo, las evidencias recopiladas reflejan el esfuerzo y la dedicación puestos en las actividades desarrolladas durante el módulo.'
        },
        {
          type: 'highlight',
          text: 'Los aprendizajes adquiridos constituyen una base importante para continuar mejorando nuestra formación profesional.'
        }
      ]
    },

   /* INTEGRANTES */
    {
      id: 'integrantes',
      category: 'final',
      world: 'castillo',
      order: 3,
      title: 'Integrantes',
      blocks: [
        {
          type: 'heading',
          text: 'Integrantes'
        },
        {
          type: 'text',
          text: 'Estudiantes del VIII ciclo del Programa de Estudios de Educación Inicial.'
        },
        {
          type: 'text',
          text: '01. Acevedo Ureta Fabiana Briguitt'
        },
        {
          type: 'text',
          text: '02. Artica Chamorro Sayuri'
        },
        {
          type: 'text',
          text: '03. Artica Mayta Lizzeth Lenny'
        },
        {
          type: 'text',
          text: '04. Coca Fernández Dayne Maricielo'
        },
        {
          type: 'text',
          text: '05. Cruz Loayza María De Los Angeles'
        },
        {
          type: 'text',
          text: '06. Jeremías Vega Yahaira Monsherad'
        },
        {
          type: 'text',
          text: '07. Maravi Ames Ruth Analy'
        },
        {
          type: 'text',
          text: '08. Olivar Sapallanay Liz Cristel'
        },
        {
          type: 'text',
          text: '09. Rosales Gómez Grecia Samantha'
        },
        {
          type: 'text',
          text: '10. Romero Mayhua Nadine'
        },
        {
          type: 'text',
          text: '11. Vidal Carbajal Yasmin Nataly'
        },
        {
          type: 'text',
          text: '12. Tapia Meza Yoceli Stefani'
        }
      ]
    }
  ]
};
