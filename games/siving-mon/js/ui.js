// Siving-Mon – felles dialogboks og menyer (tastatur + mus/touch).

const UI = {
  active: null, // { onKey(key) } når en dialog/meny har fokus

  el() { return document.getElementById('dialog'); },

  // Viser en trener-/NPC-sprite over dialogboksen (null skjuler den).
  portrait(src) {
    const img = document.getElementById('portrait');
    if (!img) return;
    if (!src) { img.hidden = true; img.removeAttribute('src'); return; }
    if (img.getAttribute('src') !== src) img.src = src;
    img.hidden = false;
  },

  // Viser tekst og venter på Enter/Space/klikk.
  say(text) {
    return new Promise(resolve => {
      const box = this.el();
      box.innerHTML = '';
      const p = document.createElement('div'); p.className = 'dlg-text';
      const more = document.createElement('span'); more.className = 'dlg-more'; more.textContent = '▼';
      box.append(p, more); box.hidden = false; box.classList.remove('status');
      // Skrivemaskin: teksten kommer bokstav for bokstav (tekstfart i innstillingene). Første trykk viser resten.
      const speed = { sakte: 45, normal: 22, rask: 9, straks: 0 }[(typeof Settings !== 'undefined' && Settings.cfg.text) || 'normal'] ?? 22;
      let shown = speed ? 0 : text.length, timer = null;
      const render = () => { p.textContent = text.slice(0, shown); more.hidden = shown < text.length; };
      if (speed) timer = setInterval(() => { shown = Math.min(text.length, shown + 1); render(); if (shown >= text.length) clearInterval(timer); }, speed);
      render();
      const done = () => {
        if (shown < text.length) { shown = text.length; clearInterval(timer); render(); return; }
        box.hidden = true; box.onclick = null; this.active = null; resolve();
      };
      box.onclick = done;
      this.active = { onKey: k => { if (k === 'ok' || k === 'back') done(); } };
    });
  },

  // Viser et valg. Returnerer indeks, eller -1 hvis avbrutt (bare når cancel = true).
  choose(text, options, { cancel = true, columns = 1 } = {}) {
    return new Promise(resolve => {
      const box = this.el();
      box.innerHTML = '';
      if (text) { const p = document.createElement('div'); p.className = 'dlg-text'; p.textContent = text; box.append(p); }
      const grid = document.createElement('div'); grid.className = 'dlg-opts'; grid.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
      let sel = 0;
      const btns = options.map((o, i) => {
        const b = document.createElement('button');
        if (typeof o === 'string') b.textContent = o; else { b.innerHTML = o.html; if (o.disabled) b.disabled = true; }
        b.onclick = e => { e.stopPropagation(); if (!b.disabled) finish(i); };
        b.onmouseenter = () => { sel = i; paint(); };
        grid.append(b); return b;
      });
      box.append(grid); box.hidden = false; box.classList.remove('status');
      const paint = () => btns.forEach((b, i) => b.classList.toggle('sel', i === sel));
      const finish = i => { box.hidden = true; this.active = null; resolve(i); };
      // Start på første valg som kan velges (f.eks. når et angrep er tomt for PP)
      const firstOk = btns.findIndex(b => !b.disabled);
      if (firstOk > 0) sel = firstOk;
      paint();
      this.active = { onKey: k => {
        const n = btns.length;
        if (k === 'down') sel = Math.min(n - 1, sel + columns);
        if (k === 'up') sel = Math.max(0, sel - columns);
        if (k === 'right') sel = Math.min(n - 1, sel + 1);
        if (k === 'left') sel = Math.max(0, sel - 1);
        if (k === 'ok' && !btns[sel].disabled) return finish(sel);
        if (k === 'back' && cancel) return finish(-1);
        paint();
      } };
    });
  },

  // Større panel (lag, leaderboard, bytte, innlogging). build(div, close) fyller innholdet.
  // Piltastene flytter fokus mellom knappene i panelet (nærmeste i den retningen), Enter trykker.
  // opts.size: 'menu' (smal liste ved siden av spillet), 'wide' (kart, flerspiller) eller vanlig. På PC legger panelet seg
  // som et vindu over spillet i stedet for å dekke hele skjermen.
  panel(title, build, opts = {}) {
    return new Promise(resolve => {
      const wrap = document.getElementById('panel');
      wrap.dataset.size = opts.size || 'normal';
      wrap.innerHTML = `<div class="panel-head"><h2></h2><button class="close" aria-label="Lukk">✕</button></div><div class="panel-body"></div>`;
      wrap.querySelector('h2').textContent = title;
      let done = false;
      const close = v => { if (done) return; done = true; wrap.hidden = true; wrap.classList.remove('in'); this.active = null; resolve(v); };
      wrap.querySelector('.close').onclick = () => close(null);
      wrap.hidden = false;
      wrap.classList.remove('in'); void wrap.offsetWidth; wrap.classList.add('in');
      const body = wrap.querySelector('.panel-body');
      this.active = { panel: true, onKey: k => {
        if (k === 'back') return close(null);
        if (document.activeElement && document.activeElement.matches('input, textarea, select')) return;
        const btns = [...body.querySelectorAll('button:not([disabled])')].filter(b => b.offsetParent);
        if (!btns.length) return;
        const cur = btns.includes(document.activeElement) ? document.activeElement : null;
        if (k === 'ok') { if (cur) cur.click(); else btns[0].focus(); return; }
        if (!cur) return btns[0].focus();
        const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const dir = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k];
        if (!dir) return;
        let best = null, bestD = Infinity;
        for (const b of btns) {
          if (b === cur) continue;
          const q = b.getBoundingClientRect(), dx = q.left + q.width / 2 - cx, dy = q.top + q.height / 2 - cy;
          const along = dx * dir[0] + dy * dir[1], across = Math.abs(dx * dir[1] + dy * dir[0]);
          if (along <= 2) continue;
          const d = along + across * 2;
          if (d < bestD) { bestD = d; best = b; }
        }
        if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); }
      } };
      build(body, close);
    });
  },

  // Ikke-blokkerende statusboks (f.eks. «Venter på motstanderen...») med valgfrie knapper.
  status(text, buttons = []) {
    const box = this.el(), handlers = {}, keys = new Set();
    box.innerHTML = '';
    box.classList.add('status');
    const p = document.createElement('div'); p.className = 'dlg-text'; p.innerHTML = '<span class="spinner"></span>';
    const label = document.createElement('span'); label.textContent = text; p.append(label);
    const row = document.createElement('div'); row.className = 'dlg-opts row-opts';
    box.append(p, row); box.hidden = false;
    const prev = this.active;
    this.active = { onKey: () => {} };
    const api = {
      set: t => { label.textContent = t; },
      has: k => keys.has(k),
      add: (lbl, key) => { keys.add(key); const b = document.createElement('button'); b.textContent = lbl; b.onclick = e => { e.stopPropagation(); (handlers[key] || (() => {}))(); b.disabled = true; }; row.append(b); },
      on: (key, fn) => { handlers[key] = fn; },
      close: () => { if (!box.classList.contains('status')) return; box.classList.remove('status'); box.hidden = true; if (this.active && this.active !== prev) this.active = null; },
    };
    buttons.forEach(([l, k]) => api.add(l, k));
    return api;
  },
};

// Tastatur → logiske taster
const KEYMAP = {
  ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down',
  ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right',
  Enter: 'ok', ' ': 'ok', z: 'ok', Z: 'ok', Escape: 'back', x: 'back', X: 'back', m: 'menu', M: 'menu',
};

function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
