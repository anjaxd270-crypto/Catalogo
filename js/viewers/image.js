/* Imagen con ampliación (botones, rueda, pellizco, doble toque), arrastre y galería. */
(function (C) {
  'use strict';
  const { el, clamp } = C;

  C.viewers.image = function (r, box, api) {
    const events = C.disposer();
    const group = api.group.filter((id) => api.resource(id).type === 'image');
    const pos = group.indexOf(r.id);
    const stage = el('div', { class: 'zoom', tabindex: '0', 'aria-label': 'Imagen. Use + y − para ampliar, flechas para moverse.' });
    const img = el('img', { alt: r.alt || r.title || '', draggable: 'false' });
    const status = el('p', { class: 'estado', role: 'status', text: 'Cargando…' });
    let scale = 1, x = 0, y = 0;

    function paint() {
      const mx = Math.max(0, (img.offsetWidth * scale - stage.clientWidth) / 2);
      const my = Math.max(0, (img.offsetHeight * scale - stage.clientHeight) / 2);
      x = clamp(x, -mx, mx);
      y = clamp(y, -my, my);
      img.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      level.textContent = Math.round(scale * 100) + ' %';
      stage.classList.toggle('zoom--activo', scale > 1);
    }
    /* Amplía manteniendo fijo el punto (cx, cy), medido desde el centro. */
    function zoom(next, cx = 0, cy = 0) {
      next = clamp(next, 1, 5);
      const k = next / scale;
      x = cx - (cx - x) * k;
      y = cy - (cy - y) * k;
      scale = next;
      paint();
    }
    const centre = (e) => {
      const b = stage.getBoundingClientRect();
      return [e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2];
    };
    const step = (d) => { const next = group[pos + d]; if (next) api.select(next); };
    const button = (text, label, fn, disabled) =>
      el('button', { type: 'button', class: 'btn', text, 'aria-label': label, onclick: fn, disabled });

    const level = el('span', { class: 'visor__dato', 'aria-live': 'polite' });
    api.tools.append(
      button('−', 'Reducir', () => zoom(scale / 1.4)), level,
      button('+', 'Ampliar', () => zoom(scale * 1.4)),
      button('Ajustar', 'Ajustar a la pantalla', () => { x = y = 0; zoom(1); }));
    if (group.length > 1) {
      api.tools.append(
        button('‹', 'Imagen anterior', () => step(-1), pos === 0),
        el('span', { class: 'visor__dato', text: `${pos + 1} / ${group.length}` }),
        button('›', 'Imagen siguiente', () => step(1), pos === group.length - 1));
    }

    box.append(stage);
    stage.append(status);
    img.onload = () => { status.remove(); stage.append(img); paint(); };
    img.onerror = () => api.fail(`No se pudo cargar la imagen "${r.title || r.id}".`);
    img.src = C.safeUrl(r.src) || '';

    if (group.length > 1) {
      const strip = el('div', { class: 'tira' }, group.map((id) => {
        const item = api.resource(id);
        return el('button', { type: 'button', class: 'tira__item', 'aria-current': id === r.id ? 'true' : null,
          'aria-label': item.title || id, onclick: () => api.select(id) },
          el('img', { src: C.safeUrl(item.thumb || item.src), alt: '', loading: 'lazy' }));
      }));
      box.append(strip);
    }

    const pointers = new Map();
    let pinch = 0, start = null, lastTap = 0, pinched = false;
    const spread = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); };

    events.on(stage, 'pointerdown', (e) => {
      stage.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, e);
      if (pointers.size === 1) { start = { x: e.clientX, y: e.clientY }; pinched = false; }
      else { pinch = spread(); pinched = true; }
    });
    events.on(stage, 'pointermove', (e) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      pointers.set(e.pointerId, e);
      if (pointers.size === 2) {
        const d = spread();
        const [a, b] = [...pointers.values()];
        const [cx, cy] = centre({ clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 });
        if (pinch) zoom(scale * d / pinch, cx, cy);
        pinch = d;
      } else if (scale > 1) {
        x += e.clientX - prev.clientX;
        y += e.clientY - prev.clientY;
        paint();
      }
    });
    function end(e) {
      if (!pointers.delete(e.pointerId) || pointers.size || e.type === 'pointercancel' || pinched) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (scale === 1 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) return step(dx < 0 ? 1 : -1);
      if (Math.hypot(dx, dy) < 8) {                       // doble clic o doble toque
        if (e.timeStamp - lastTap < 320) { zoom(scale > 1 ? 1 : 2.5, ...centre(e)); lastTap = 0; }
        else lastTap = e.timeStamp;
      }
    }
    events.on(stage, 'pointerup', end);
    events.on(stage, 'pointercancel', end);
    events.on(stage, 'wheel', (e) => { e.preventDefault(); zoom(scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15), ...centre(e)); }, { passive: false });
    events.on(api.dialog, 'keydown', (e) => {
      const move = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
      if (e.key === '+' || e.key === '=') zoom(scale * 1.4);
      else if (e.key === '-') zoom(scale / 1.4);
      else if (e.key === '0') { x = y = 0; zoom(1); }
      else if (move && scale > 1) { x += move[0]; y += move[1]; paint(); }
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
      else return;
      e.preventDefault();
    });
    events.on(window, 'resize', paint);
    stage.focus();
    return events.dispose;
  };
})(window.Catalogo);
