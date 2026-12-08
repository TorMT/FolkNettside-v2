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
  // Teksten legges ut ferdig (usynlig) med en gang, så ord aldri hopper til neste linje mens den skrives, og bokstavene
  // tones inn jevnt i takt med skjermen (requestAnimationFrame). Litt pause etter punktum og komma gir naturlig rytme.
  // Boksen blir stående mellom replikker som kommer rett etter hverandre, så den ikke blinker.
  say(text) {
    return new Promise(resolve => {
      const box = this.el(), wasOpen = this.keepOpen();
      box.innerHTML = '';
      // V19 fase 6: «Navn: «replikk»» får et navneskilt over boksen og en egen stemme (js/voice.js)
      const said = /^([^:«»\n]{1,40}): «([\s\S]*)»$/.exec(String(text)), speaker = said ? said[1] : null;
      if (said) {
        text = said[2];
        const tag = document.createElement('div'); tag.className = 'dlg-name'; tag.textContent = speaker;
        if (typeof Voice !== 'undefined') tag.style.setProperty('--nc', Voice.color(speaker));
        box.append(tag);
      }
      const p = document.createElement('div'); p.className = 'dlg-text';
      const more = document.createElement('span'); more.className = 'dlg-more'; more.textContent = '▼'; more.hidden = true;
      const chars = [...String(text)];
      const spans = chars.map(c => { const sp = document.createElement('span'); sp.textContent = c; return sp; });
      p.append(...spans);
      box.append(p, more); box.hidden = false; box.classList.remove('status'); box.classList.toggle('stay', wasOpen); box.classList.toggle('named', !!said);
      const cps = { sakte: 28, normal: 55, rask: 120, straks: 0 }[(typeof Settings !== 'undefined' && Settings.cfg.text) || 'normal'] ?? 55;
      // tidspunktet hver bokstav skal vises (ms), med pauser etter tegnsetting
      let acc = 0;
      const at = chars.map((c, i) => { const t = acc; acc += 1000 / (cps || 1) * ('.!?'.includes(c) ? 7 : ',;:'.includes(c) ? 3 : c === '\n' ? 5 : 1); return t; });
      let shown = 0, raf = 0;
      const t0 = performance.now();
      const reveal = (n, quiet) => { for (; shown < n; shown++) { spans[shown].className = 'on'; if (!quiet && typeof Voice !== 'undefined') Voice.letter(speaker, chars[shown]); } more.hidden = shown < chars.length; };
      if (!cps) { p.classList.add('all'); reveal(chars.length, true); }
      else {
        const tick = now => { let n = shown; while (n < chars.length && at[n] <= now - t0) n++; reveal(n); if (shown < chars.length) raf = requestAnimationFrame(tick); };
        raf = requestAnimationFrame(tick);
      }
      const done = () => {
        if (shown < chars.length) { cancelAnimationFrame(raf); p.classList.add('all'); reveal(chars.length, true); return; }   // første trykk: vis resten (uten en byge av pip)
        box.onclick = null; this.active = null; this.hideSoon(); resolve();
      };
      box.onclick = done;
      this.active = { onKey: k => { if (k === 'ok' || k === 'back') done(); } };
    });
  },
  // Skjul dialogboksen litt senere; kommer det en ny replikk før det, blir den stående (ingen blinking)
  hideSoon() { const box = this.el(); clearTimeout(this._hide); this._hide = setTimeout(() => { box.hidden = true; box.classList.remove('stay'); }, 90); },
  keepOpen() { clearTimeout(this._hide); return !this.el().hidden; },

  // Viser et valg. Returnerer indeks, eller -1 hvis avbrutt (bare når cancel = true).
  choose(text, options, { cancel = true, columns = 1 } = {}) {
    return new Promise(resolve => {
      const box = this.el(); box.classList.toggle('stay', this.keepOpen());
      box.innerHTML = '';
      if (text) { const p = document.createElement('div'); p.className = 'dlg-text'; p.textContent = text; box.append(p); }
      const grid = document.createElement('div'); grid.className = 'dlg-opts'; grid.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
      let sel = 0;
      const btns = options.map((o, i) => {
        const b = document.createElement('button');
        if (typeof o === 'string') b.textContent = o; else { b.innerHTML = o.html; if (o.disabled) b.disabled = true; }
        b.onclick = e => { e.stopPropagation(); if (!b.disabled) finish(i); };
        b.onmousemove = () => { if (sel !== i) { sel = i; paint(); } };   // bare ekte musebevegelse, ikke en peker som tilfeldigvis står der menyen dukker opp
        grid.append(b); return b;
      });
      box.append(grid);
      // Synlig tilbakeknapp når valget kan avbrytes (mus/berøring har ingen Esc-tast)
      if (cancel) { const back = document.createElement('button'); back.className = 'dlg-back'; back.type = 'button'; back.textContent = '← Tilbake';
        back.onclick = e => { e.stopPropagation(); finish(-1); }; box.append(back); }
      box.hidden = false; box.classList.remove('status');
      const paint = () => btns.forEach((b, i) => b.classList.toggle('sel', i === sel));
      const finish = i => { this.active = null; this.hideSoon(); resolve(i); };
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
        if (typeof UIFX !== 'undefined' && ['up', 'down', 'left', 'right'].includes(k)) UIFX.tick();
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
      const token = (wrap.dataset.token = String(Math.random()));
      // Lukking: panelet glir ut før det skjules (bare hvis ingen nytt panel har tatt over i mellomtiden)
      const close = v => { if (done) return; done = true; this.active = null; wrap.classList.remove('in'); wrap.classList.add('out');
        setTimeout(() => { if (wrap.dataset.token === token) { wrap.hidden = true; wrap.classList.remove('out'); } }, typeof prefersReducedMotion === 'function' && prefersReducedMotion() ? 0 : 140); resolve(v); };
      wrap.querySelector('.close').onclick = () => close(null);
      wrap.hidden = false;
      wrap.classList.remove('in', 'out'); void wrap.offsetWidth; wrap.classList.add('in');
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
        if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); if (typeof UIFX !== 'undefined') UIFX.tick(); }
      } };
      build(body, close);
    });
  },

  // Ikke-blokkerende statusboks (f.eks. «Venter på motstanderen...») med valgfrie knapper.
  status(text, buttons = []) {
    const box = this.el(), handlers = {}, keys = new Set();
    this.keepOpen();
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
  Enter: 'ok', ' ': 'ok', e: 'ok', E: 'ok', z: 'ok', Z: 'ok', Escape: 'back', x: 'back', X: 'back', m: 'menu', M: 'menu',
};

function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
