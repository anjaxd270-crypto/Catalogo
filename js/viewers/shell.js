/*
 * Contenedor común de visores (<dialog> modal: atrapa el foco y aísla el libro).
 * Un visor es: Catalogo.viewers[tipo] = (recurso, caja, api) => función de limpieza
 */
(function (C) {
  'use strict';
  const { el } = C;

  C.createViewerShell = function ({ dialog, onCloseRequest, onSelect, store }) {
    const title = el('h2', { class: 'visor__titulo', id: 'visor-titulo' });
    const tools = el('div', { class: 'visor__herramientas' });
    const original = el('a', { class: 'btn', target: '_blank', rel: 'noopener noreferrer', text: 'Abrir original ↗' });
    const close = el('button', { type: 'button', class: 'btn', text: 'Cerrar ✕', onclick: () => onCloseRequest() });
    const body = el('div', { class: 'visor__cuerpo' });
    dialog.replaceChildren(el('div', { class: 'visor__barra' }, title, tools, original, close), body);
    dialog.setAttribute('aria-labelledby', 'visor-titulo');

    let cleanup = null;
    let shownId = null;
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); onCloseRequest(); });
    dialog.addEventListener('close', () => { if (shownId && !dialog.open) onCloseRequest(); });

    function dispose() {
      if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
      tools.replaceChildren();
      body.replaceChildren();
    }

    function open(id, group) {
      if (shownId === id && dialog.open) return;
      dispose();
      shownId = id;
      const r = store.resource(id);
      title.textContent = r ? r.title || r.id : 'Recurso no disponible';
      const href = r && C.safeUrl(r.url || r.src || (r.sources && r.sources[0]));
      original.hidden = !href;
      if (href) original.href = href;
      if (!dialog.open) dialog.showModal();

      const api = {
        tools,
        dialog,
        group: (group && group.includes(id) ? group : [id]).filter((x) => store.resource(x)),
        resource: (x) => store.resource(x),
        select: onSelect,
        fail(message) {
          body.replaceChildren(C.errorBox(message, () => { shownId = null; open(id, group); }));
        }
      };
      const view = r && C.viewers[r.type];
      if (!view) return api.fail(r ? `No hay visor para el tipo "${r.type}".` : `El recurso "${id}" no existe.`);
      try { cleanup = view(r, body, api) || null; }
      catch (e) { console.error(e); api.fail('No se pudo abrir el recurso.'); }
    }

    return {
      open,
      close() {
        if (shownId === null && !dialog.open) return;
        shownId = null;
        dispose();
        if (dialog.open) dialog.close();
      }
    };
  };
})(window.Catalogo);
