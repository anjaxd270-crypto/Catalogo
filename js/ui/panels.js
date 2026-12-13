/* Ficha de producto, índice de acceso rápido y diagnóstico. */
(function (C) {
  'use strict';
  const { el } = C;

  const header = (title, onClose, id) => el('div', { class: 'panel__barra' },
    el('h2', { id, text: title }),
    el('button', { type: 'button', class: 'btn', text: 'Cerrar ✕', onclick: onClose }));

  C.createProductPanel = function ({ dialog, store, ctx, onCloseRequest }) {
    let shown = null;
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); onCloseRequest(); });
    dialog.addEventListener('close', () => { if (shown && !dialog.open) onCloseRequest(); });
    return {
      open(id) {
        if (shown === id && dialog.open) return;
        shown = id;
        const p = store.product(id);
        const cat = p && store.category(p.category);
        const local = Object.assign({}, ctx, { openResource: (r) => ctx.openResource(r, p.resources) });
        dialog.setAttribute('aria-labelledby', 'ficha-titulo');
        dialog.replaceChildren(
          header(p ? p.name || p.id : 'Producto no disponible', onCloseRequest, 'ficha-titulo'),
          el('div', { class: 'panel__cuerpo' }, p
            ? [cat && el('p', { class: 'aviso', text: cat.title }),
               p.description && el('p', { text: p.description }),
               el('ul', { class: 'productos' }, (p.resources || []).map((r) => el('li', {}, C.resourceControl(r, local))))]
            : C.errorBox(`El producto "${id}" no existe.`)));
        if (!dialog.open) dialog.showModal();
      },
      close() {
        if (!shown && !dialog.open) return;
        shown = null;
        dialog.replaceChildren();
        if (dialog.open) dialog.close();
      }
    };
  };

  C.createMenu = function ({ dialog, store, goToPage, openDiagnostics }) {
    const close = () => dialog.close();
    return {
      open(currentIndex) {
        const current = store.pages[currentIndex];
        dialog.setAttribute('aria-labelledby', 'indice-titulo');
        dialog.replaceChildren(
          header('Índice', close, 'indice-titulo'),
          el('nav', { class: 'panel__cuerpo' },
            store.categories.map((cat) => el('section', {},
              el('h3', { text: cat.title || cat.id }),
              el('ul', { class: 'indice' }, store.pagesOf(cat.id).map((p) => el('li', {},
                el('button', { type: 'button', class: 'btn', 'aria-current': current && p.id === current.id ? 'page' : null,
                  onclick: () => { close(); goToPage(p.id); } },
                  el('span', { text: p.title || p.id }),
                  el('span', { text: String(store.indexOfPage(p.id) + 1) })))))))),
          el('div', { class: 'panel__pie' }, el('button', { type: 'button', class: 'btn',
            text: `Diagnóstico (${store.issues.length})`, onclick: () => { close(); openDiagnostics(); } })));
        dialog.showModal();
        const active = dialog.querySelector('[aria-current]');
        if (active) active.focus();
      }
    };
  };

  C.createDiagnostics = function ({ dialog, store }) {
    const line = (i) => el('li', { 'data-level': i.level, text: `${i.level === 'error' ? 'Error' : 'Aviso'} · ${i.where}: ${i.message}` });
    let run = 0;
    dialog.addEventListener('close', () => { run += 1; });
    return {
      open() {
        const list = el('ul', { class: 'diagnostico' }, store.issues.map(line));
        const status = el('p', { role: 'status', text: store.issues.length
          ? `${store.issues.length} problema(s) en los datos.` : 'No se detectaron problemas en los datos.' });
        const check = el('button', { type: 'button', class: 'btn', text: 'Comprobar archivos', onclick: async () => {
          const mine = ++run;
          check.disabled = true;
          let ok = 0, unknown = 0, missing = 0;
          for (const r of store.resources()) {
            status.textContent = `Comprobando ${r.id}…`;
            const result = await C.checkResource(r);
            if (mine !== run) return;
            if (result === 'ok') ok += 1;
            else if (result === 'unknown') unknown += 1;
            else { missing += 1; list.append(line({ level: 'error', where: `resources.${r.id}`, message: `No se encuentra: ${r.src || r.url}` })); }
          }
          status.textContent = `Archivos correctos: ${ok}. Faltantes: ${missing}. No verificables: ${unknown}.`;
        } });
        dialog.setAttribute('aria-labelledby', 'diag-titulo');
        dialog.replaceChildren(header('Diagnóstico', () => dialog.close(), 'diag-titulo'),
          el('div', { class: 'panel__cuerpo' }, status, check, list));
        dialog.showModal();
      }
    };
  };
})(window.Catalogo);
