
(function (C) {
  'use strict';

  const { el, blocks } = C;

  const TYPE_LABELS = {
    image: 'Imagen',
    video: 'Video',
    audio: 'Audio',
    pdf: 'PDF',
    document: 'Documento',
    presentation: 'Presentación',
    embed: 'Contenido interactivo',
    link: 'Enlace externo'
  };

  C.typeLabel = (type) => TYPE_LABELS[type] || type;

  const missing = (what) => C.errorBox(`Elemento faltante: ${what}`);

  /* Recursos */
  C.resourceControl = function (id, ctx) {
    const resource = ctx.store.resource(id);

    if (!resource) {
      return missing(`recurso "${id}"`);
    }

    // Archivos HTML locales
    const isLocalHTML =
      resource.src &&
      typeof resource.src === 'string' &&
      resource.src.toLowerCase().split('?')[0].endsWith('.html');

    if (isLocalHTML) {
      const preview = el('div', {
        class: 'recurso-visual'
      });

      const frame = el('iframe', {
        class: 'recurso-visual__marco',
        src: resource.src,
        title: resource.title || 'Actividad educativa',
        loading: 'lazy',
        allow: 'fullscreen; autoplay'
      });

      preview.appendChild(frame);

      const footer = el('div', {
        class: 'recurso-visual__pie'
      });

      footer.appendChild(el('h3', {
        class: 'recurso-visual__titulo',
        text: resource.title || resource.id
      }));

      footer.appendChild(el('a', {
        class: 'recurso-visual__enlace',
        href: resource.src,
        target: '_blank',
        rel: 'noopener noreferrer',
        text: 'Abrir actividad ↗'
      }));

      preview.appendChild(footer);

      return preview;
    }

    // Enlaces externos y recursos Canva
    if (resource.type === 'link') {
      const isCanva = id.startsWith('canva-');

      const embedHref = C.safeUrl(
        resource.embedUrl || (!isCanva ? resource.url : null)
      );

      const externalHref = C.safeUrl(
        resource.publicUrl || resource.url || resource.src
      );

      const preview = el('div', {
        class: 'recurso-visual'
      });

      if (embedHref) {
        const frame = el('iframe', {
          class: 'recurso-visual__marco',
          src: embedHref,
          title: resource.title || 'Recurso educativo',
          loading: 'lazy',
          allow: 'fullscreen; autoplay; clipboard-write; encrypted-media; picture-in-picture',
          allowfullscreen: true,
          referrerpolicy: 'strict-origin-when-cross-origin'
        });

        preview.appendChild(frame);
      } else {
        preview.appendChild(el('div', {
          class: 'recurso-visual__alternativa',
          text: 'Este recurso está disponible en su plataforma original.'
        }));
      }

      const footer = el('div', {
        class: 'recurso-visual__pie'
      });

      footer.appendChild(el('h3', {
        class: 'recurso-visual__titulo',
        text: resource.title || resource.id
      }));

      if (externalHref) {
        footer.appendChild(el('a', {
          class: 'recurso-visual__enlace',
          href: externalHref,
          target: '_blank',
          rel: 'noopener noreferrer',
          text: 'Abrir recurso ↗'
        }));
      }

      preview.appendChild(footer);

      return preview;
    }

    // Videos
    if (resource.type === 'video') {
      return C.renderVideoResource(resource);
    }

    // Imágenes
    if (resource.type === 'image') {
      return el('div', {
        class: 'bloque-imagen'
      }, C.lazyImage(
        resource.src,
        resource.title || resource.id
      ));
    }

    // Otros recursos
    const href = C.safeUrl(resource.url || resource.src);

    return el('a', {
      class: 'btn btn--recurso',
      href: href || '#',
      target: '_blank',
      rel: 'noopener noreferrer',
      text: `${resource.title || resource.id} ↗`
    });
  };

  /* Reproductor de video */
  C.renderVideoResource = function (resource) {
    const figure = el('figure', {
      class: 'evidencia-video'
    });

    const player = el('video', {
      class: 'evidencia-video__reproductor',
      controls: true,
      preload: 'metadata',
      playsinline: true,
      src: resource.src,
      title: resource.title || 'Video educativo'
    });

    figure.appendChild(player);

    figure.appendChild(el('figcaption', {
      class: 'evidencia-video__titulo',
      text: resource.title || resource.id
    }));

    return figure;
  };

  /* Títulos */
  blocks.heading = (block) =>
    el('h2', {
      class: 'bloque-titulo',
      text: block.text
    });

  blocks.subtitle = (block) =>
    el('p', {
      class: 'bloque-subtitulo',
      text: block.text
    });

  /* Textos */
  blocks.text = (block) =>
    el('p', {
      class: 'bloque-texto',
      text: block.text
    });

  blocks.highlight = (block) =>
    el('blockquote', {
      class: 'bloque-destacado',
      text: block.text
    });

  /* Etiquetas y notas */
  blocks.label = (block) =>
    el('span', {
      class: 'bloque-etiqueta',
      text: block.text
    });

  blocks.note = (block) =>
    el('aside', {
      class: 'bloque-nota',
      text: block.text
    });

  /* Portada */
  blocks.cover = function (block, ctx) {
    const resource = ctx.store.resource(block.resource);

    if (!resource) {
      return missing(`imagen de portada "${block.resource}"`);
    }

    if (resource.type !== 'image') {
      return missing(`"${block.resource}" debe ser una imagen`);
    }

    const cover = el('section', {
      class: 'bloque-portada',
      'aria-label': block.title || 'Portada del catálogo'
    });

    const background = el('div', {
      class: 'bloque-portada__fondo'
    });

    background.appendChild(C.lazyImage(
      resource.src,
      'Paisaje mágico de la portada'
    ));

    cover.appendChild(background);

    cover.appendChild(el('div', {
      class: 'bloque-portada__velo'
    }));

    const decorations = el('div', {
      class: 'bloque-portada__decoracion',
      'aria-hidden': 'true'
    });

    ['✦', '✧', '✦'].forEach((symbol, index) => {
      decorations.appendChild(el('span', {
        class: `portada-destello portada-destello--${['uno', 'dos', 'tres'][index]}`,
        text: symbol
      }));
    });

    cover.appendChild(decorations);

    const content = el('div', {
      class: 'bloque-portada__contenido'
    });

    const top = el('header', {
      class: 'bloque-portada__superior'
    });

    top.appendChild(el('p', {
      class: 'bloque-portada__institucion',
      text: block.institution
    }));

    top.appendChild(el('p', {
      class: 'bloque-portada__programa',
      text: block.program
    }));

    content.appendChild(top);

    const center = el('div', {
      class: 'bloque-portada__central'
    });

    center.appendChild(el('p', {
      class: 'bloque-portada__sobre-titulo',
      text: ''
    }));

    center.appendChild(el('h1', {
      class: 'bloque-portada__titulo',
      text: block.title
    }));

    if (block.phrase) {
      center.appendChild(el('p', {
        class: 'bloque-portada__frase',
        text: block.phrase
      }));
    }

    content.appendChild(center);

    const bottom = el('footer', {
      class: 'bloque-portada__inferior'
    });

    // bottom.appendChild(el('span', {
    //   class: 'bloque-portada__ciclo',
    //   text: `CICLO ${block.cycle}`
    // }));

    bottom.appendChild(el('span', {
      class: 'bloque-portada__separador',
      text: '✦'
    }));

    bottom.appendChild(el('span', {
      class: 'bloque-portada__anio',
      text: block.year
    }));

    content.appendChild(bottom);
    cover.appendChild(content);

    return cover;
  };

  /* Columnas */
  blocks.columns = function (block) {
    const container = el('div', {
      class: 'bloque-columnas'
    });

    (block.items || []).forEach((item, index) => {
      const column = el('section', {
        class: `bloque-columnas__item bloque-columnas__item--${index % 3 + 1}`
      });

      if (item.title) {
        column.appendChild(el('h3', {
          class: 'bloque-columnas__titulo',
          text: item.title
        }));
      }

      if (item.text) {
        column.appendChild(el('p', {
          class: 'bloque-columnas__texto',
          text: item.text
        }));
      }

      container.appendChild(column);
    });

    return container;
  };

  /* Actividades */
  blocks.activity = function (block) {
    const activity = el('section', {
      class: 'bloque-actividad'
    });

    activity.appendChild(el('span', {
      class: 'bloque-actividad__rotulo',
      text: '¡ES TU TURNO!'
    }));

    activity.appendChild(el('h3', {
      class: 'bloque-actividad__titulo',
      text: block.title
    }));

    activity.appendChild(el('p', {
      class: 'bloque-actividad__descripcion',
      text: block.description
    }));

    return activity;
  };

  /* Información */
  blocks.infoCard = function (block) {
    const info = el('section', {
      class: 'bloque-info'
    });

    info.appendChild(el('h3', {
      class: 'bloque-info__titulo',
      text: block.title
    }));

    info.appendChild(el('p', {
      class: 'bloque-info__texto',
      text: block.text
    }));

    return info;
  };

  /* Bloques de recursos */
  blocks.resource = (block, ctx) =>
    el('div', {
      class: 'bloque-recurso'
    }, C.resourceControl(block.resource, ctx));

  /* Videos visibles */
  blocks.video = function (block, ctx) {
    const resource = ctx.store.resource(block.resource);

    if (!resource) {
      return missing(`video "${block.resource}"`);
    }

    if (resource.type !== 'video') {
      return missing(`"${block.resource}" no es un video`);
    }

    return el('div', {
      class: 'bloque-video'
    }, C.renderVideoResource(resource));
  };

  /* Miniaturas de imágenes */
  function thumb(id, group, ctx) {
    const resource = ctx.store.resource(id);

    if (!resource) {
      return missing(`recurso "${id}"`);
    }

    const name = resource.title || resource.id;

    const item = el('figure', {
      class: 'galeria__elemento'
    });

    const button = el('button', {
      type: 'button',
      class: 'miniatura',
      'data-resource': id,
      'aria-label': `Ampliar: ${name}`,
      onclick: () => ctx.openResource(id, group)
    }, C.lazyImage(resource.thumb || resource.src, name));

    item.appendChild(button);

    item.appendChild(el('figcaption', {
      class: 'galeria__titulo',
      text: name
    }));

    return item;
  }

  blocks.image = (block, ctx) =>
    el('div', {
      class: 'bloque-imagen'
    }, thumb(block.resource, [block.resource], ctx));

  /* Galerías */
  blocks.gallery = (block, ctx) =>
    el('div', {
      class: 'galeria'
    }, (block.resources || []).map((id) =>
      thumb(id, block.resources, ctx)
    ));

  /* Productos */
  blocks.products = (block, ctx) =>
    el('ul', {
      class: 'productos'
    }, (block.products || []).map((id) => {
      const product = ctx.store.product(id);

      if (!product) {
        return el('li', {}, missing(`producto "${id}"`));
      }

      return el('li', {
        class: 'producto-item'
      }, el('button', {
        type: 'button',
        class: 'btn btn--producto',
        'data-product': id,
        text: product.name || product.id,
        onclick: () => ctx.openProduct(id)
      }));
    }));

  /* Navegación */
  blocks.pageLink = (block, ctx) => {
    const index = ctx.store.indexOfPage(block.page);

    if (index < 0) {
      return missing(`página "${block.page}"`);
    }

    return el('button', {
      type: 'button',
      class: 'btn btn--pagina',
      onclick: () => ctx.goToPage(block.page),
      text: block.label || `Ir a ${ctx.store.pages[index].title || block.page}`
    });
  };

  /* Índice */
  blocks.toc = (block, ctx) =>
    el('nav', {
      class: 'indice-pagina',
      'aria-label': 'Índice del catálogo'
    }, ctx.store.categories.map((category) => {
      const first = ctx.store.pagesOf(category.id)[0];

      if (!first) {
        return null;
      }

      return el('button', {
        type: 'button',
        class: 'btn btn--indice',
        text: category.title || category.id,
        onclick: () => ctx.goToPage(first.id)
      });
    }).filter(Boolean));

  /* Renderizado general */
  C.renderBlock = function (block, ctx) {
    const render = block && blocks[block.type];

    if (!render) {
      return missing(`tipo de bloque "${block && block.type}"`);
    }

    try {
      return render(block, ctx);
    } catch (error) {
      console.error('[catálogo] bloque', block, error);
      return C.errorBox('No se pudo mostrar este contenido.');
    }
  };

})(window.Catalogo);
