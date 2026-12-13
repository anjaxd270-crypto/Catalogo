
/* Construcción diferida de páginas: solo existen en memoria las cercanas a la vista. */
(function (C) {
  'use strict';

  C.createPageCache = function (store, ctx) {
    const cache = new Map();
    const scrolls = new Map();

    function build(i) {
      const page = store.pages[i];
      const cat = store.category(page.category);
      const blocks = page.blocks || [];

      const isCover = blocks.some((b) => b.type === 'cover');

      const isBackCover = [
        'contraportada',
        'contra-portada',
        'final'
      ].includes(page.id);

      const world = page.world || (cat && cat.world) || '';

      const classes = [
        'pagina',
        isCover ? 'pagina--portada' : '',
        isBackCover ? 'pagina--contraportada' : ''
      ].filter(Boolean).join(' ');

      const bodyClasses = [
        'pagina__cuerpo',
        isCover ? 'pagina__cuerpo--portada' : ''
      ].filter(Boolean).join(' ');

      const titleId = `titulo-${page.id}`;

      const header = C.el('header', {
        class: 'pagina__cabecera',
        text: cat ? cat.title : ''
      });

      const body = C.el('div', {
        class: bodyClasses,
        tabindex: '0',
        onscroll: (e) => {
          scrolls.set(i, e.target.scrollTop);
        }
      });

      if (!isCover) {
        body.appendChild(C.el('h1', {
          id: titleId,
          text: page.title || page.id
        }));
      }

      blocks.forEach((block) => {
        const rendered = C.renderBlock(block, ctx);

        if (rendered) {
          body.appendChild(rendered);
        }
      });

      if (!blocks.length) {
        body.appendChild(C.el('p', {
          class: 'estado',
          text: 'Página sin contenido.'
        }));
      }

      const footer = C.el('footer', {
        class: 'pagina__pie',
        text: String(i + 1)
      });

      const attributes = {
        class: classes,
        'data-page': page.id,
        'data-world': world
      };

      if (!isCover) {
        attributes['aria-labelledby'] = titleId;
      }

      return C.el(
        'article',
        attributes,
        header,
        body,
        footer
      );
    }

    function release(node) {
      node.querySelectorAll('video,audio').forEach((media) => {
        media.pause();
        media.removeAttribute('src');
        media.load();
      });

      node.remove();
    }

    return {
      get(i) {
        if (i === null || i < 0 || i >= store.pages.length) {
          return null;
        }

        if (!cache.has(i)) {
          cache.set(i, build(i));
        }

        return cache.get(i);
      },

      restoreScroll(i) {
        const node = cache.get(i);

        if (node && scrolls.has(i)) {
          const body = node.querySelector('.pagina__cuerpo');

          if (body) {
            body.scrollTop = scrolls.get(i);
          }
        }
      },

      load(i) {
        const node = this.get(i);

        if (node) {
          node.querySelectorAll('.media').forEach((media) => {
            if (typeof media.load === 'function') {
              media.load();
            }
          });
        }
      },

      keep(indexes) {
        const wanted = new Set(indexes);

        for (const [i, node] of cache) {
          if (!wanted.has(i)) {
            release(node);
            cache.delete(i);
          }
        }
      },

      clear() {
        this.keep([]);
      },

      size: () => cache.size
    };A
  };
})(window.Catalogo);
