/* PDF (PDF.js, con visor del navegador como respaldo), documentos de texto y presentaciones. */
(function (C) {
  'use strict';
  const { el, clamp } = C;
  let pdfjs = null;

  function loadPdfjs() {
    if (!pdfjs) {
      const base = new URL('vendor/pdfjs/', document.baseURI).href;
      pdfjs = import(base + 'pdf.min.mjs').then((lib) => {
        lib.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.min.mjs';
        return lib;
      });
      pdfjs.catch(() => { pdfjs = null; });
    }
    return pdfjs;
  }

  function nativeFrame(url, box, title, note) {
    box.replaceChildren(el('p', { class: 'aviso', text: note }), el('iframe', { src: url, title }));
  }

  C.viewers.pdf = function (r, box, api) {
    const url = C.safeUrl(r.src);
    const title = r.title || r.id;
    if (!url) return api.fail('La ruta del PDF no es válida.');
    if (C.isFileProtocol()) {
      nativeFrame(url, box, title, 'Vista básica del navegador (sin servidor). En algunos celulares use "Abrir original".');
      return;
    }

    let closed = false, doc = null, loading = null, task = null, page = 1, zoom = 1, timer = 0;
    const canvas = el('canvas', { role: 'img' });
    const scroller = el('div', { class: 'pdf' }, canvas);
    const count = el('span', { class: 'visor__dato', 'aria-live': 'polite' });
    const btn = (text, label, fn) => el('button', { type: 'button', class: 'btn', text, 'aria-label': label, onclick: fn });
    const prev = btn('‹', 'Página anterior del PDF', () => show(page - 1));
    const next = btn('›', 'Página siguiente del PDF', () => show(page + 1));
    box.append(el('p', { class: 'estado', role: 'status', text: 'Cargando PDF…' }));

    async function show(n) {
      if (!doc) return;
      page = clamp(n, 1, doc.numPages);
      count.textContent = `${page} / ${doc.numPages}`;
      prev.disabled = page === 1;
      next.disabled = page === doc.numPages;
      if (task) task.cancel();
      try {
        const p = await doc.getPage(page);
        if (closed || p.pageNumber !== page) return;
        if (task) task.cancel();
        const fit = Math.max(200, scroller.clientWidth - 24) / p.getViewport({ scale: 1 }).width;
        const viewport = p.getViewport({ scale: Math.min(fit, 1.6) * zoom });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = Math.floor(viewport.width) + 'px';
        canvas.setAttribute('aria-label', `${title}, página ${page}`);
        task = p.render({ canvasContext: canvas.getContext('2d'), viewport, transform: [dpr, 0, 0, dpr, 0, 0] });
        await task.promise;
        canvas.dataset.page = page;
      } catch (e) {
        if (!closed && e.name !== 'RenderingCancelledException') { console.error(e); api.fail('No se pudo mostrar esta página del PDF.'); }
      }
    }

    loadPdfjs().then((lib) => {
      if (closed) return null;
      loading = lib.getDocument({ url, isEvalSupported: false });
      return loading.promise.then((d) => {
        if (closed) return;
        doc = d;
        api.tools.append(prev, count, next,
          btn('−', 'Reducir', () => { zoom = clamp(zoom / 1.25, 0.5, 4); show(page); }),
          btn('+', 'Ampliar', () => { zoom = clamp(zoom * 1.25, 0.5, 4); show(page); }));
        box.replaceChildren(scroller);
        show(1);
      }, (e) => {
        if (!closed) { console.warn(e); api.fail('No se pudo cargar el PDF (archivo ausente o dañado).'); }
      });
    }).catch((e) => {
      console.warn(e);
      if (!closed) nativeFrame(url, box, title, 'Se usa el visor del navegador.');
    });

    const onResize = () => { clearTimeout(timer); timer = setTimeout(() => show(page), 200); };
    window.addEventListener('resize', onResize);
    return () => {
      closed = true;
      clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      if (task) task.cancel();
      if (loading) loading.destroy();
    };
  };

  const TEXT = /\.(txt|md|csv|json)(\?|#|$)/i;

  C.viewers.document = function (r, box, api) {
    const url = C.safeUrl(r.src);
    const name = r.title || r.id;
    if (!url) return api.fail('La ruta del documento no es válida.');
    if (/\.pdf(\?|#|$)/i.test(r.src)) return C.viewers.pdf(r, box, api);
    const unavailable = (why) => box.replaceChildren(el('div', { class: 'estado' },
      el('p', { text: why }),
      el('a', { class: 'btn', href: url, target: '_blank', rel: 'noopener noreferrer', text: `Abrir o descargar: ${name} ↗` })));
    if (!TEXT.test(r.src)) return unavailable('Este formato no se puede previsualizar en el navegador.');
    if (C.isFileProtocol()) return unavailable('La vista previa de texto necesita abrir el catálogo con un servidor.');

    const abort = new AbortController();
    box.append(el('p', { class: 'estado', role: 'status', text: 'Cargando documento…' }));
    fetch(url, { signal: abort.signal })
      .then((res) => { if (!res.ok) throw new Error(res.status); return res.text(); })
      .then((text) => box.replaceChildren(el('pre', { class: 'documento', tabindex: '0', text })))
      .catch((e) => { if (e.name !== 'AbortError') api.fail('No se pudo cargar el documento.'); });
    return () => abort.abort();
  };

  /* Los navegadores no muestran PPTX: se usa su PDF exportado ("preview"), una URL "embed" o la descarga. */
  C.viewers.presentation = function (r, box, api) {
    if (r.preview) return C.viewers.pdf(Object.assign({}, r, { src: r.preview }), box, api);
    if (r.embed) return C.viewers.embed(r, box, api);
    return C.viewers.document(r, box, api);
  };
})(window.Catalogo);
