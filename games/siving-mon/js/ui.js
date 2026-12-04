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
      const p = document.createElement('div'); p.className = 'dlg-text'; p.textContent = text;
      const more = document.createElement('span'); more.className = 'dlg-more'; more.textContent = '▼';
      box.append(p, more); box.hidden = false;
      const done = () => { box.hidden = true; box.onclick = null; this.active = null; resolve(); };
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
      box.append(grid); box.hidden = false;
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
  panel(title, build) {
    return new Promise(resolve => {
      const wrap = document.getElementById('panel');
      wrap.innerHTML = `<div class="panel-head"><h2></h2><button class="close">✕</button></div><div class="panel-body"></div>`;
      wrap.querySelector('h2').textContent = title;
      const close = v => { wrap.hidden = true; this.active = null; resolve(v); };
      wrap.querySelector('.close').onclick = () => close(null);
      wrap.hidden = false;
      this.active = { onKey: k => { if (k === 'back') close(null); }, panel: true };
      build(wrap.querySelector('.panel-body'), close);
    });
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
