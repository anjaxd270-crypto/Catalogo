/* Video, contenido incrustado y enlaces. */
(function (C) {
  'use strict';
  const { el } = C;

  C.viewers.video = function (r, box, api) {
    const video = el('video', { controls: true, playsinline: true, preload: 'metadata',
      poster: r.poster ? C.safeUrl(r.poster) : null });
    const list = (r.sources || [r.src]).map((s) => C.safeUrl(s)).filter(Boolean);
    const sources = list.map((src) => el('source', { src }));
    const fail = () => api.fail('No se pudo reproducir el video (archivo ausente o formato no compatible).');
    if (!sources.length) return fail();
    sources[sources.length - 1].addEventListener('error', fail);
    video.addEventListener('error', fail);
    video.append(...sources);
    box.append(video);
    return () => { video.pause(); video.replaceChildren(); video.load(); };
  };

  C.viewers.embed = function (r, box, api) {
    const url = C.safeUrl(r.embed || r.src);
    if (!url || !/^https?:/.test(url)) return api.fail('Este contenido necesita una dirección http(s) válida.');
    const frame = el('iframe', { src: url, title: r.title || r.id, allow: 'fullscreen; picture-in-picture',
      sandbox: 'allow-scripts allow-same-origin allow-popups allow-presentation', referrerpolicy: 'strict-origin-when-cross-origin' });
    box.append(el('p', { class: 'aviso', text: 'Si el sitio no permite mostrarse aquí, use "Abrir original".' }), frame);
    return () => { frame.src = 'about:blank'; };
  };

  C.viewers.link = function (r, box, api) {
    const href = C.safeUrl(r.url);
    if (!href) return api.fail('La dirección del enlace no es válida.');
    box.append(el('div', { class: 'estado' },
      el('p', { text: href }),
      el('a', { class: 'btn', href, target: '_blank', rel: 'noopener noreferrer', text: 'Abrir enlace ↗' })));
  };
})(window.Catalogo);
