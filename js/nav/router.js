/*
 * Rutas por fragmento (funcionan sin servidor):
 *   #/p/<página>[/producto/<producto>][/r/<recurso>]
 * Cada entrada del historial guarda su profundidad (para "Volver") y el grupo de la galería.
 */
(function (C) {
  'use strict';

  C.createRouter = function (onRoute) {
    const events = C.disposer();
    let depth = 0;
    let lastKey = null;

    function parse(hash) {
      const parts = String(hash).replace(/^#\/?/, '').split('/').filter(Boolean);
      const route = { page: null, product: null, resource: null };
      const keys = { p: 'page', producto: 'product', r: 'resource' };
      for (let i = 0; i + 1 < parts.length; i += 2) {
        if (keys[parts[i]]) {
          try { route[keys[parts[i]]] = decodeURIComponent(parts[i + 1]); } catch (e) { /* ruta mal escrita */ }
        }
      }
      return route;
    }

    function format(r) {
      let h = '#/p/' + encodeURIComponent(r.page);
      if (r.product) h += '/producto/' + encodeURIComponent(r.product);
      if (r.resource) h += '/r/' + encodeURIComponent(r.resource);
      return h;
    }

    const current = () => Object.assign(parse(location.hash), { group: (history.state && history.state.group) || null });

    function emit() {
      lastKey = location.hash + '|' + depth;
      onRoute(current());
    }

    function go(route, { replace = false } = {}) {
      const hash = format(route);
      const same = hash === location.hash;
      if (same && !replace) return emit();               // evita entradas duplicadas
      if (!replace) depth += 1;
      history[replace ? 'replaceState' : 'pushState']({ depth, group: route.group || null }, '', hash);
      emit();
    }

    function external() {
      if (history.state && typeof history.state.depth === 'number') depth = history.state.depth;
      else {                                              // hash escrito a mano o enlace interno
        depth += 1;
        history.replaceState({ depth, group: null }, '', location.hash);
      }
      if (location.hash + '|' + depth !== lastKey) emit();
    }
    events.on(window, 'popstate', external);
    events.on(window, 'hashchange', external);

    return {
      go, current,
      canGoBack: () => depth > 0,
      back() { if (depth > 0) history.back(); },
      start() {
        depth = (history.state && history.state.depth) || 0;
        history.replaceState({ depth, group: (history.state && history.state.group) || null }, '', location.hash || '#/');
        emit();
      },
      destroy: events.dispose
    };
  };
})(window.Catalogo);
