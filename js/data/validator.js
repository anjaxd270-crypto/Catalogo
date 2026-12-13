
/* Validación de los datos del catálogo. */
(function (w) {
  'use strict';

  const C = (w.Catalogo = w.Catalogo || {
    viewers: {},
    blocks: {}
  });

  const RESOURCE_TYPES = {
    image: ['src'],
    video: ['src'],
    pdf: ['src'],
    document: ['src'],
    presentation: ['src'],
    embed: ['src'],
    link: ['url']
  };

  const BLOCK_TYPES = {
    heading: ['text'],
    text: ['text'],
    image: ['resource'],
    video: ['resource'],
    resource: ['resource'],
    gallery: ['resources'],
    products: ['products'],
    pageLink: ['page'],
    toc: [],

    cover: ['resource', 'institution', 'program', 'cycle', 'year', 'title'],
    subtitle: ['text'],
    highlight: ['text'],
    columns: ['items'],
    activity: ['title', 'description'],
    infoCard: ['title', 'text'],
    note: ['text'],
    label: ['text']
  };

  C.schema = {
    RESOURCE_TYPES,
    BLOCK_TYPES
  };

  C.validate = function (data) {
    const issues = [];

    const report = (level, where, message) => {
      issues.push({ level, where, message });
    };

    function index(list, name) {
      const map = new Map();

      if (!Array.isArray(list)) {
        report('error', name, 'Debe ser una lista.');
        return map;
      }

      list.forEach((item, i) => {
        if (!item || typeof item.id !== 'string' ||
            !/^[\w-]+$/.test(item.id)) {
          report(
            'error',
            `${name}[${i}]`,
            'Falta "id" o contiene caracteres no permitidos.'
          );
        } else if (map.has(item.id)) {
          report(
            'error',
            `${name}.${item.id}`,
            'Identificador duplicado; se ignora la repetición.'
          );
        } else {
          map.set(item.id, item);
        }
      });

      return map;
    }

    data = data || {};

    const categories = index(data.categories, 'categories');
    const resources = index(data.resources, 'resources');
    const products = index(data.products, 'products');
    const pages = index(data.pages, 'pages');

    /* Recursos */
    for (const resource of resources.values()) {
      const required = RESOURCE_TYPES[resource.type];

      if (!required) {
        report(
          'error',
          `resources.${resource.id}`,
          `Tipo de recurso desconocido: "${resource.type}".`
        );
      } else {
        required.forEach((field) => {
          if (!resource[field]) {
            report(
              'error',
              `resources.${resource.id}`,
              `Falta el campo "${field}".`
            );
          }
        });
      }
    }

    const checkRefs = (map, ids, where, kind) => {
      (ids || []).forEach((id) => {
        if (!map.has(id)) {
          report(
            'error',
            where,
            `${kind} inexistente: "${id}".`
          );
        }
      });
    };

    /* Productos */
    for (const product of products.values()) {
      if (!categories.has(product.category)) {
        report(
          'warning',
          `products.${product.id}`,
          `Categoría inexistente: "${product.category}".`
        );
      }

      checkRefs(
        resources,
        product.resources,
        `products.${product.id}`,
        'Recurso'
      );
    }

    /* Páginas y bloques */
    for (const page of pages.values()) {
      const where = `pages.${page.id}`;

      if (!categories.has(page.category)) {
        report(
          'warning',
          where,
          `Categoría inexistente: "${page.category}".`
        );
      }

      if (!Array.isArray(page.blocks) || !page.blocks.length) {
        report('warning', where, 'Página sin contenido.');
        continue;
      }

      page.blocks.forEach((block, i) => {
        const at = `${where}.blocks[${i}]`;
        const required = BLOCK_TYPES[block && block.type];

        if (!required) {
          report(
            'error',
            at,
            `Tipo de bloque desconocido: "${block && block.type}".`
          );
          return;
        }

        required.forEach((field) => {
          const value = block[field];

          if (
            value === undefined ||
            value === null ||
            value === ''
          ) {
            report(
              'error',
              at,
              `Falta el campo "${field}".`
            );
          }
        });

        if (block.resource) {
          checkRefs(resources, [block.resource], at, 'Recurso');
        }

        if (block.resources) {
          checkRefs(resources, block.resources, at, 'Recurso');
        }

        if (block.products) {
          checkRefs(products, block.products, at, 'Producto');
        }

        if (block.page) {
          checkRefs(pages, [block.page], at, 'Página');
        }

        if (block.type === 'cover' && block.resource) {
          const resource = resources.get(block.resource);

          if (resource && resource.type !== 'image') {
            report(
              'error',
              at,
              'La portada necesita un recurso de tipo imagen.'
            );
          }
        }

        if (block.type === 'columns' && Array.isArray(block.items)) {
          block.items.forEach((item, j) => {
            if (!item || !item.text) {
              report(
                'error',
                `${at}.items[${j}]`,
                'Cada columna necesita texto.'
              );
            }
          });
        }
      });
    }

    if (!pages.size) {
      report('error', 'pages', 'El catálogo no tiene páginas.');
    }

    return {
      issues,
      categories,
      resources,
      products,
      pages
    };
  };

})(typeof window !== 'undefined' ? window : globalThis);
