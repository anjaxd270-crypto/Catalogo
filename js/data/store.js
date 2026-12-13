/* Modelo del catálogo (orden y consultas) y comprobación de disponibilidad de archivos. */
(function (C) {
  'use strict';

  const byOrder = (a, b) => (a.order ?? Infinity) - (b.order ?? Infinity);

  C.createStore = function (data) {
    const v = C.validate(data);
    const categories = [...v.categories.values()].sort(byOrder);
    const catPos = new Map(categories.map((c, i) => [c.id, i]));
    const pos = (p) => (catPos.has(p.category) ? catPos.get(p.category) : categories.length);
    /* Orden: primero la categoría, después "order" dentro de ella. */
    const pages = [...v.pages.values()].sort((a, b) => pos(a) - pos(b) || byOrder(a, b));
    const pageIndex = new Map(pages.map((p, i) => [p.id, i]));

    return {
      settings: Object.assign({ title: 'Catálogo', pageRatio: 0.707, flipDuration: 700 }, data && data.settings),
      issues: v.issues,
      categories,
      pages,
      indexOfPage: (id) => (pageIndex.has(id) ? pageIndex.get(id) : -1),
      category: (id) => v.categories.get(id),
      resource: (id) => v.resources.get(id),
      resources: () => [...v.resources.values()],
      product: (id) => v.products.get(id),
      pagesOf: (catId) => pages.filter((p) => p.category === catId)
    };
  };

  /**
   * Comprueba si un archivo existe. Devuelve 'ok' | 'missing' | 'unknown'.
   * Con file:// solo es posible comprobar imágenes y video.
   */
  C.checkResource = async function (r) {
    if (r.type === 'link' || r.type === 'embed') return C.safeUrl(r.url || r.src) ? 'unknown' : 'missing';
    const src = r.src || (r.sources && r.sources[0]);
    const url = C.safeUrl(src);
    if (!url) return 'missing';
    if (r.type === 'image') {
      return new Promise((done) => {
        const img = new Image();
        img.onload = () => done('ok');
        img.onerror = () => done('missing');
        img.src = url;
      });
    }
    if (C.isFileProtocol() || new URL(url).origin !== location.origin) return 'unknown';
    try {
      const res = await fetch(url, { method: 'HEAD' });
      return res.ok ? 'ok' : 'missing';
    } catch (e) { return 'unknown'; }
  };
})(window.Catalogo);
