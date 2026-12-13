/* Arranque: conecta datos, libro, rutas, visores y controles. */
(function (C) {
  'use strict';
  const $ = (id) => document.getElementById(id);

  function fatal(message) {
    $('carga').hidden = false;
    $('carga').replaceChildren(C.errorBox(message, () => location.reload()));
  }

  function start() {
    if (!window.CATALOGO_DATA) return fatal('No se pudieron cargar los datos (data/catalog.js).');
    const store = C.createStore(window.CATALOGO_DATA);
    store.issues.forEach((i) => console.warn(`[catálogo] ${i.where}: ${i.message}`));
    if (!store.pages.length) return fatal('El catálogo está vacío: no hay páginas que mostrar.');

    document.title = store.settings.title;
    $('titulo').textContent = store.settings.title;

    let book = null, router = null;
    const route = () => router.current();
    const pageIdAt = (i) => store.pages[i].id;

    const goToPage = (id) => { if (!book.isBusy()) router.go({ page: id }); };
    const goToIndex = (i) => { if (i !== null) goToPage(pageIdAt(C.clamp(i, 0, store.pages.length - 1))); };
    const step = (dir) => goToIndex(book.neighbour(dir));

    /* Cierra la capa superior: vuelve en el historial o, si se entró por enlace directo, la retira. */
    function closeLayer(layer) {
      const r = route();
      if (!r[layer]) return;
      if (router.canGoBack()) router.back();
      else router.go(Object.assign(r, { [layer]: null }), { replace: true });
    }

    const ctx = {
      store,
      goToPage,
      openProduct: (id) => { if (!book.isBusy()) router.go({ page: route().page, product: id }); },
      openResource: (id, group) => {
        if (book.isBusy()) return;
        router.go({ page: route().page, product: route().product, resource: id, group: group || null });
      }
    };

    const shell = C.createViewerShell({
      dialog: $('visor'), store,
      onCloseRequest: () => closeLayer('resource'),
      onSelect: (id) => router.go(Object.assign(route(), { resource: id }), { replace: true })
    });
    const panel = C.createProductPanel({ dialog: $('ficha'), store, ctx, onCloseRequest: () => closeLayer('product') });
    const diagnostics = C.createDiagnostics({ dialog: $('diagnostico'), store });
    const menu = C.createMenu({ dialog: $('indice'), store, goToPage, openDiagnostics: diagnostics.open });

    function toast(message) {
      $('aviso-global').textContent = message;
      $('aviso-global').hidden = false;
      clearTimeout(toast.timer);
      toast.timer = setTimeout(() => { $('aviso-global').hidden = true; }, 4000);
    }

    /* Lleva la interfaz al estado que indica la ruta. Se puede llamar las veces que haga falta. */
    function sync() {
      const r = route();
      if (!r.page) return router.go({ page: pageIdAt(0) }, { replace: true });
      const i = store.indexOfPage(r.page);
      if (i < 0) {
        toast(`La página "${r.page}" no existe. Se muestra el inicio.`);
        return router.go({ page: pageIdAt(0) }, { replace: true });
      }
      if (!r.resource) shell.close();
      if (!r.product) panel.close();
      $('volver').disabled = !router.canGoBack();
      if (book.isBusy()) return;                          // se reintenta al terminar el giro
      ['indice', 'diagnostico'].forEach((id) => { if ($(id).open) $(id).close(); });
      book.goTo(i, { instant: !!(r.product || r.resource) });
      if (r.product) panel.open(r.product);
      if (r.resource) shell.open(r.resource, r.group);
    }

    function onChange(s) {
      const numbers = s.visible.map((i) => i + 1).join('–');
      $('contador').textContent = `${numbers} de ${s.total}`;
      const slider = $('progreso');
      slider.max = s.total;
      slider.value = s.index + 1;
      slider.setAttribute('aria-valuetext', `Página ${numbers} de ${s.total}`);
      $('anterior').setAttribute('aria-disabled', String(!s.hasPrev));
      $('siguiente').setAttribute('aria-disabled', String(!s.hasNext));
    }

    const onBusy = (busy) => {
      $('app').setAttribute('aria-busy', String(busy));
      if (!busy && router) queueMicrotask(sync);
    };

    router = C.createRouter(sync);
    const startAt = Math.max(0, store.indexOfPage(new RegExp('^#/p/([^/]+)').exec(location.hash)?.[1]));
    book = C.createBook({
      host: $('escenario'), store,
      cache: C.createPageCache(store, ctx),
      onChange, onBusy,
      onRequest: (i) => { if (store.indexOfPage(route().page) !== i) router.go({ page: pageIdAt(i) }); }
    });
    book.goTo(startAt, { instant: true });

    $('anterior').onclick = () => step(-1);
    $('siguiente').onclick = () => step(1);
    $('inicio').onclick = () => goToIndex(0);
    $('volver').onclick = () => { if (!book.isBusy()) router.back(); };
    $('abrir-indice').onclick = () => menu.open(book.state().index);
    $('progreso').oninput = (e) => { $('contador').textContent = `${e.target.value} de ${store.pages.length}`; };
    $('progreso').onchange = (e) => {
      if (book.isBusy()) return onChange(book.state());
      goToIndex(Number(e.target.value) - 1);
    };

    document.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (document.querySelector('dialog[open]') || e.target.closest('input,textarea,select,video')) return;
      const action = {
        ArrowLeft: () => step(-1), PageUp: () => step(-1),
        ArrowRight: () => step(1), PageDown: () => step(1),
        Home: () => goToIndex(0), End: () => goToIndex(store.pages.length - 1),
        i: () => menu.open(book.state().index), I: () => menu.open(book.state().index)
      }[e.key];
      if (!action) return;
      e.preventDefault();
      action();
    });

    router.start();
    $('carga').hidden = true;
    C.app = { store, book, router };                      // útil para depurar desde la consola
  }

  try { start(); }
  catch (e) { console.error(e); fatal('El catálogo no pudo iniciarse.'); }
})(window.Catalogo);
