/*
 * Motor del libro. Una "vista" es un pliego de dos páginas (modo doble) o una página (modo simple).
 * Todo giro se describe entre la vista menor A y la mayor B con un progreso p de 0 (A) a 1 (B):
 * avanzar anima p 0→1 y retroceder 1→0, así ambos sentidos comparten la misma geometría.
 */
(function (C) {
  'use strict';
  const { el, clamp } = C;
  const INTERACTIVE = 'a,input,select,textarea,video,audio';

  C.createBook = function ({ host, store, cache, onChange, onRequest, onBusy }) {
    const events = C.disposer();
    const total = store.pages.length;

    const leftSlot = el('div', { class: 'hueco hueco--izq' });
    const rightSlot = el('div', { class: 'hueco hueco--der' });
    const front = el('div', { class: 'cara cara--frente' });
    const back = el('div', { class: 'cara cara--reverso' });
    const leaf = el('div', { class: 'hoja', hidden: true }, front, back);
    const cast = el('div', { class: 'sombra-proyectada', hidden: true });
    const book = el('div', { class: 'libro' }, leftSlot, rightSlot, cast, leaf);
    host.replaceChildren(book);

    let mode = 'single';
    let index = 0;          // página ancla (se conserva al girar el dispositivo)
    let pageW = 0, pageH = 0;
    let turn = null;        // giro en curso
    let drag = null;
    let raf = 0;
    let suppressClick = false;

    /* ---------- Vistas ---------- */
    const viewOf = (i) => (mode === 'single' ? i : Math.floor((i + 1) / 2));
    const viewCount = () => (mode === 'single' ? total : Math.floor(total / 2) + 1);
    function pagesOfView(v) {
      if (mode === 'single') return { left: null, right: v };
      const left = v === 0 ? null : v * 2 - 1;
      const right = v * 2 < total ? v * 2 : null;
      return { left, right };
    }
    const visible = (v) => Object.values(pagesOfView(v)).filter((i) => i !== null);
    /* Desplazamiento para centrar la portada y la contraportada en modo doble. */
    function shift(v) {
      if (mode === 'single') return 0;
      const p = pagesOfView(v);
      return p.left === null ? -pageW / 2 : p.right === null ? pageW / 2 : 0;
    }

    function place(slot, i, live) {
      const node = cache.get(i);
      if (!node) { slot.replaceChildren(); return; }
      node.inert = !live;
      if (slot.firstChild !== node || slot.childNodes.length !== 1) {
        slot.replaceChildren(node);
        cache.restoreScroll(i);                          // mover un nodo reinicia su desplazamiento
      }
    }

    /* Precarga la vista actual y sus vecinas; libera el resto. */
    function preload() {
      const v = viewOf(index);
      const near = [v - 1, v, v + 1].filter((x) => x >= 0 && x < viewCount()).flatMap(visible);
      cache.keep(near);
      near.forEach((i) => cache.load(i));
    }

    function renderStatic() {
      const p = pagesOfView(viewOf(index));
      leaf.hidden = cast.hidden = true;
      front.replaceChildren();
      back.replaceChildren();
      place(leftSlot, p.left, true);
      place(rightSlot, p.right, true);
      leftSlot.classList.toggle('hueco--vacio', p.left === null);
      rightSlot.classList.toggle('hueco--vacio', p.right === null);
      book.style.transform = `translateX(${shift(viewOf(index))}px)`;
      preload();
    }

    /* ---------- Tamaño ---------- */
    function layout() {
      const W = host.clientWidth, H = host.clientHeight;
      if (!W || !H) return;
      const ratio = store.settings.pageRatio;
      /* Doble página solo si cada hoja resulta legible. */
      const double = W >= 760 && H >= 480 && W / H >= 1.15;
      const next = double ? 'double' : 'single';
      if (double) {
        pageH = Math.floor(Math.min(H, W / 2 / ratio));
        pageW = Math.floor(pageH * ratio);
      } else if (W < 600 || H < 500) {
        /* Móvil: la página aprovecha el área disponible en lugar de encogerse. */
        pageW = Math.floor(Math.min(W, 760));
        pageH = Math.floor(Math.min(H, pageW / 0.45));
      } else {
        pageH = Math.floor(Math.min(H, W / ratio));
        pageW = Math.floor(pageH * ratio);
      }
      finishNow();
      mode = next;
      book.dataset.mode = mode;
      host.style.setProperty('--pw', pageW + 'px');
      book.style.width = (mode === 'double' ? pageW * 2 : pageW) + 'px';
      book.style.height = pageH + 'px';
      renderStatic();
      onChange(state());
    }

    /* ---------- Giro ---------- */
    function prepare(targetIndex) {
      const from = viewOf(index), to = viewOf(targetIndex);
      const dir = to > from ? 1 : -1;
      const A = pagesOfView(Math.min(from, to)), B = pagesOfView(Math.max(from, to));
      turn = { from, to, dir, target: targetIndex, p: dir > 0 ? 0 : 1 };

      [...visible(from), ...visible(to)].forEach((i) => cache.load(i));
      leftSlot.replaceChildren();
      rightSlot.replaceChildren();
      front.replaceChildren();
      back.replaceChildren();

      if (mode === 'double') {
        place(leftSlot, A.left, false);
        place(rightSlot, B.right, false);
        place(front, A.right, false);
        place(back, B.left, false);
        leftSlot.classList.toggle('hueco--vacio', A.left === null);
        rightSlot.classList.toggle('hueco--vacio', B.right === null);
      } else {
        place(rightSlot, B.right, false);
        place(front, A.right, false);
        rightSlot.classList.remove('hueco--vacio');
      }
      leaf.hidden = cast.hidden = false;
      book.classList.add('libro--girando');
      paint();
      onBusy(true);
    }

    function paint() {
      const p = turn.p;
      const curve = Math.sin(Math.PI * p); // 0 en reposo, 1 en vertical
      leaf.style.transform = `rotateY(${-180 * p}deg)`;
      leaf.style.setProperty('--luz', curve.toFixed(3));
      /* La sombra cae sobre la página hacia la que se inclina la hoja. */
      cast.style.opacity = (curve * 0.5).toFixed(3);
      cast.classList.toggle('sombra-proyectada--izq', p > 0.5);
      cast.style.width = `${Math.abs(Math.cos(Math.PI * p)) * pageW * 0.6 + pageW * 0.1}px`;
      const a = Math.min(turn.from, turn.to), b = Math.max(turn.from, turn.to);
      book.style.transform = `translateX(${shift(a) + (shift(b) - shift(a)) * p}px)`;
    }

    function animate(toP, commit, duration) {
      const start = turn.p, t0 = performance.now();
      const ms = C.reducedMotion() ? 0 : duration;
      turn.commit = commit;
      const step = (now) => {
        const t = ms ? clamp((now - t0) / ms, 0, 1) : 1;
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        turn.p = start + (toP - start) * eased;
        paint();
        if (t < 1) raf = requestAnimationFrame(step);
        else finish();
      };
      raf = requestAnimationFrame(step);
    }

    function finish() {
      cancelAnimationFrame(raf);
      const done = turn;
      turn = null;
      drag = null;
      if (done.commit) index = done.target;
      book.classList.remove('libro--girando');
      renderStatic();
      if (done.resolve) done.resolve(done.commit);      // primero se actualiza la ruta
      onChange(state());
      onBusy(false);
    }

    /* Termina de inmediato (cambio de tamaño u orientación). */
    function finishNow() {
      if (!turn) return;
      if (turn.commit === undefined) turn.commit = false;
      finish();
    }

    function goTo(target, { instant = false } = {}) {
      target = clamp(target, 0, total - 1);
      if (turn) return Promise.resolve(false);           // bloqueo durante la transición
      if (viewOf(target) === viewOf(index)) {
        index = target;
        onChange(state());
        return Promise.resolve(true);
      }
      if (instant || C.reducedMotion() || !pageW) {
        index = target;
        renderStatic();
        onChange(state());
        return Promise.resolve(true);
      }
      return new Promise((resolve) => {
        prepare(target);
        turn.resolve = resolve;
        animate(turn.dir > 0 ? 1 : 0, true, store.settings.flipDuration);
      });
    }

    /* Índice ancla de la vista contigua, o null si no existe. */
    function neighbour(dir) {
      const v = viewOf(index) + dir;
      if (v < 0 || v >= viewCount()) return null;
      const p = pagesOfView(v);
      return p.left !== null ? p.left : p.right;
    }

    /* ---------- Gestos (ratón, dedo y lápiz) ---------- */
    events.on(host, 'pointerdown', (e) => {
      if (turn || drag || !e.isPrimary || e.button !== 0 || e.target.closest(INTERACTIVE)) return;
      suppressClick = false;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
    });

    events.on(window, 'pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.active) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; } // desplazamiento vertical
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        const dir = dx < 0 ? 1 : -1;
        const target = neighbour(dir);
        if (target === null) { drag = null; return; }
        drag.active = true;
        suppressClick = true;
        drag.x = e.clientX;
        host.setPointerCapture(e.pointerId);             // la página tocada va a cambiar de sitio
        prepare(target);
        return;
      }
      const span = pageW * (mode === 'double' ? 1.6 : 0.9);
      const moved = clamp((-(e.clientX - drag.x) * turn.dir) / span, 0, 1);
      turn.p = turn.dir > 0 ? moved : 1 - moved;
      const dt = e.timeStamp - drag.lastT;
      if (dt > 0) drag.v = (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX;
      drag.lastT = e.timeStamp;
      paint();
    });

    function release(e, cancelled) {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      if (!d.active || !turn) return;
      const moved = turn.dir > 0 ? turn.p : 1 - turn.p;
      const flick = -d.v * turn.dir > 0.45 && e.timeStamp - d.lastT < 120;
      const commit = !cancelled && (moved > 0.4 || flick);
      const toP = commit === (turn.dir > 0) ? 1 : 0;
      const rest = Math.abs(toP - turn.p);
      animate(toP, commit, Math.max(160, store.settings.flipDuration * rest));
      if (commit) turn.resolve = () => onRequest(index, { fromGesture: true });
    }
    events.on(window, 'pointerup', (e) => release(e, false));
    events.on(window, 'pointercancel', (e) => release(e, true));

    /* Un arrastre no debe activar el botón sobre el que empezó. */
    events.on(host, 'click', (e) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    }, true);

    let pending = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(layout);
    });
    observer.observe(host);
    events.add(() => observer.disconnect());

    function state() {
      return {
        index, mode, total, visible: visible(viewOf(index)),
        hasPrev: viewOf(index) > 0, hasNext: viewOf(index) < viewCount() - 1
      };
    }

    layout();

    return {
      goTo, neighbour, state,
      isBusy: () => !!turn || !!(drag && drag.active),
      isVisible: (i) => visible(viewOf(index)).includes(i),
      destroy() { cancelAnimationFrame(raf); cancelAnimationFrame(pending); events.dispose(); cache.clear(); host.replaceChildren(); }
    };
  };
})(window.Catalogo);
