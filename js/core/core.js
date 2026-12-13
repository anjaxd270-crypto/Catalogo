/* Espacio de nombres y utilidades comunes. Scripts clásicos: funciona también con file:// */
(function (w) {
  'use strict';
  const C = (w.Catalogo = { viewers: {}, blocks: {} });

  /** Crea un elemento. Nunca usa innerHTML: los datos no pueden inyectar código. */
  C.el = function (tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const child of children.flat()) {
      if (child !== null && child !== undefined && child !== false) node.append(child);
    }
    return node;
  };

  /** Grupo de eventos que se pueden retirar de una sola vez. */
  C.disposer = function () {
    const undo = [];
    return {
      on(target, type, fn, opts) {
        target.addEventListener(type, fn, opts);
        undo.push(() => target.removeEventListener(type, fn, opts));
      },
      add(fn) { undo.push(fn); },
      dispose() { undo.splice(0).forEach((f) => f()); }
    };
  };

  C.clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  C.reducedMotion = () => w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  C.isFileProtocol = () => w.location.protocol === 'file:';

  /** Solo se admiten rutas relativas y los protocolos indicados. */
  C.safeUrl = function (url) {
    if (typeof url !== 'string' || !url.trim()) return null;
    try {
      const u = new URL(url, document.baseURI);
      return ['http:', 'https:', 'mailto:', 'tel:', 'file:'].includes(u.protocol) ? u.href : null;
    } catch (e) { return null; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
