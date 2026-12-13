/* Carga de medios con estados (cargando / listo / error) y reintento. */
(function (C) {
  'use strict';

  C.errorBox = function (message, retry) {
    return C.el('div', { class: 'estado estado--error', role: 'alert' },
      C.el('p', { text: message }),
      retry && C.el('button', { type: 'button', class: 'btn', onclick: retry, text: 'Reintentar' }));
  };

  /** Contenedor para una imagen diferida: no descarga nada hasta llamar a load(). */
  C.lazyImage = function (src, alt, onReady) {
    const box = C.el('span', { class: 'media', 'data-state': 'idle' });
    const url = C.safeUrl(src);
    let started = false;

    function load() {
      if (started) return;
      started = true;
      box.dataset.state = 'loading';
      box.replaceChildren(C.el('span', { class: 'estado', text: 'Cargando…' }));
      if (!url) return fail();
      const img = C.el('img', { alt: alt || '', draggable: 'false', decoding: 'async' });
      img.onload = () => { box.dataset.state = 'ready'; box.replaceChildren(img); if (onReady) onReady(img); };
      img.onerror = fail;
      img.src = url;
    }
    function fail() {
      box.dataset.state = 'error';
      /* Sin botón dentro de otro botón: el reintento ocurre al volver a montar la página. */
      box.replaceChildren(C.el('span', { class: 'estado estado--error', text: 'No se pudo cargar: ' + (alt || src) }));
      started = false;
    }
    box.load = load;
    return box;
  };
})(window.Catalogo);
