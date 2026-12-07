// SivPhone (V19 fase 2): menyen er studentens telefon. Hjemskjerm med statuslinje (klokke, «batteri» = lagets HP,
// medaljer), bakgrunnsbilde etter tid på døgnet, apper med pikselikoner, dokk, varselsmerker og en meldingsapp
// der folk i spillet sender hint. Appene åpner de vanlige panelene (laget, sekken, kartet …); «Tilbake» i en app
// går til hjemskjermen igjen, som på en ekte telefon.
const PHONE_DOCK = ['party', 'bag', 'map', 'save'];
const PHONE_NAMES = { party: 'Lag', dex: 'Siving-dex', quests: 'Oppdrag', msgs: 'Meldinger', bag: 'Sekk', card: 'Studentbevis', net: 'Nett', wardrobe: 'Garderobe',
  ach: 'Trofeer', safe: 'Trygt sted', map: 'Kart', sound: 'Innstill.', save: 'Lagre', dev: 'Utvikler', home: 'Hovedmeny', v10esc: 'Nødutgang', v10photo: 'Kamera', v10ngp: 'Nytt spill+', bus: 'Buss' };
const phoneHash = t => { let h = 2166136261; for (const ch of t) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };

// Meldinger: avsender, tekst. Bygges av spilltilstanden hver gang, så de alltid er riktige.
function phoneMessages(s = game.save) {
  const out = [], mode = (typeof Settings !== 'undefined' && Settings.cfg.questHints) || 'normal';
  const g = typeof currentMainGoal === 'function' ? currentMainGoal(s) : null;
  if (g) out.push({ from: 'Studieveileder', ico: 'quests', text: `Neste steg: ${g.title}. ${g[mode] || g.normal || ''}` });
  for (const m of s.party) if (m.pendingEvolution && SPECIES[m.pendingEvolution.to]) out.push({ from: 'Siving-dex', ico: 'dex', text: `${monName(m)} er klar til å utvikle seg til ${SPECIES[m.pendingEvolution.to].name}! Åpne laget for å la det skje.` });
  const hurt = s.party.filter(m => m.hp <= 0).length;
  if (hurt) out.push({ from: 'RAPIDO', ico: 'party', text: `${hurt} på laget ditt har besvimt. Kom innom en RAPIDO, så fikser vi dem.` });
  const t = typeof osloNow === 'function' ? osloNow() : { hour: 12 };
  if (t.hour >= 23 || t.hour < 5) out.push({ from: 'Mamma', ico: 'home', text: 'Er du fortsatt oppe? Husk at forelesningen starter 08.15.' });
  else if (s.medals.length) out.push({ from: 'Rivalen', ico: 'ach', text: `${s.medals.length} medalje${s.medals.length > 1 ? 'r' : ''} allerede? Ikke bli for kjepphøy. Jeg er rett bak deg.` });
  return out.map(m => Object.assign(m, { id: phoneHash(m.from + m.text) }));
}
const phoneUnread = (s = game.save) => { const seen = new Set(s.flags.phoneSeen || []); return phoneMessages(s).filter(m => !seen.has(m.id)).length; };
function phoneBadges(s = game.save) {
  return { msgs: phoneUnread(s), party: s.party.filter(m => m.pendingEvolution).length };
}

function phoneWallpaper() {
  const t = typeof osloNow === 'function' ? osloNow() : { hour: 12 }, h = t.hour;
  const sky = h >= 21 || h < 6 ? ['#0b1026', '#1e1b4b', '#312e81'] : h < 9 ? ['#fdba74', '#f9a8d4', '#93c5fd'] : h < 17 ? ['#38bdf8', '#7dd3fc', '#bae6fd'] : ['#f97316', '#c026d3', '#4338ca'];
  // Trondheim i silhuett: fjellene, Nidarosdomen og fjorden (tegnet som enkle flater)
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 200' preserveAspectRatio='xMidYMax slice'><path d='M0 140 L22 112 L38 126 L60 98 L84 124 L100 110 L120 126 L120 200 L0 200Z' fill='%23${h >= 21 || h < 6 ? '1e1b4b' : '334155'}' opacity='.75'/><path d='M44 150 h32 v-14 h-4 v-6 h-3 v-10 l-3 -8 l-3 8 v10 h-3 v6 h-4 h-4 v-8 h-2 v8 h-6z' fill='%230f172a'/><rect x='0' y='150' width='120' height='50' fill='%230c4a6e'/><path d='M0 156 h120 M0 166 h120 M0 178 h120' stroke='%2338bdf8' stroke-width='.6' opacity='.5'/></svg>`;
  return `url("data:image/svg+xml;utf8,${svg}") bottom / cover no-repeat, linear-gradient(${sky[0]}, ${sky[1]} 55%, ${sky[2]})`;
}

function phoneHome(tiles) {
  return new Promise(resolve => {
    const s = game.save, screen = document.querySelector('.screen');
    let el = document.getElementById('phone');
    if (!el) { el = document.createElement('div'); el.id = 'phone'; screen.append(el); }
    const t = typeof osloNow === 'function' ? osloNow() : null;
    const clock = new Intl.DateTimeFormat('nb-NO', { timeZone: 'Europe/Oslo', hour: '2-digit', minute: '2-digit' }).format(new Date());
    const hp = s.party.reduce((a, m) => a + Math.max(0, m.hp), 0), max = s.party.reduce((a, m) => a + maxHp(m), 0) || 1, bat = Math.round(100 * hp / max);
    const badges = phoneBadges(s), byKey = Object.fromEntries(tiles.map(t => [t[0], t]));
    const apps = tiles.filter(t => !PHONE_DOCK.includes(t[0])), dock = PHONE_DOCK.map(k => byKey[k]).filter(Boolean);
    const icon = ([k, ico, title, sub, off], i) => `<button class="app" style="--i:${i}" data-k="${k}" ${off ? 'disabled' : ''} title="${esc(String(sub || '').replace(/<[^>]*>/g, ''))}">
      <span class="app-ico">${pixImg(k === 'msgs' ? 'phone' : k, 32) || `<span class="emo">${ico}</span>`}${badges[k] ? `<i class="app-badge">${badges[k]}</i>` : ''}</span><span class="app-name">${esc(PHONE_NAMES[k] || title)}</span></button>`;
    el.innerHTML = `<div class="phone-body"><div class="phone-screen">
      <div class="phone-status"><b>${clock}</b><span class="phone-notch"></span><span class="phone-right">🏅${s.medals.length}<span class="phone-bat" title="Laget: ${bat} % HP"><i style="width:${bat}%" class="${bat <= 20 ? 'low' : ''}"></i></span></span></div>
      <div class="phone-hello"><canvas class="skin-ico" width="36" height="48" data-skin="${esc(s.skinId)}"></canvas><div><b>${esc(s.name)}</b><small>${esc(rankTitle(s))} · ${esc(typeof weatherLabel === 'function' ? weatherLabel() : '')}</small></div></div>
      <div class="phone-apps">${apps.map(icon).join('')}</div>
      <div class="phone-dock">${dock.map((d, i) => icon(d, apps.length + i)).join('')}</div>
      <div class="phone-homebar"></div></div></div>`;
    el.querySelector('.phone-screen').style.background = phoneWallpaper();
    if (typeof paintSkins === 'function') paintSkins(el);
    el.hidden = false; el.classList.remove('out'); void el.offsetWidth; el.classList.add('in');
    let done = false;
    const close = (v, from) => {
      if (done) return; done = true; UI.active = null;
      const reduced = typeof prefersReducedMotion === 'function' && prefersReducedMotion();
      if (from && !reduced) {   // app åpnes: ikonet vokser ut av telefonen før panelet tar over
        from.classList.add('launch'); const r = from.getBoundingClientRect(), p = screen.getBoundingClientRect();
        const panel = document.getElementById('panel'); panel.style.setProperty('--zx', `${r.left + r.width / 2 - p.left}px`); panel.style.setProperty('--zy', `${r.top + r.height / 2 - p.top}px`); panel.classList.add('zoom');
      }
      el.classList.remove('in'); el.classList.add('out');
      setTimeout(() => { if (el.classList.contains('out')) { el.hidden = true; el.classList.remove('out'); } }, reduced ? 0 : 180);
      resolve(v);
    };
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (typeof Sound !== 'undefined') Sound.sfx('menu'); close(b.dataset.k, b); });
    el.onclick = e => { if (e.target === el) close(null); };
    const btns = () => [...el.querySelectorAll('.app:not([disabled])')];
    UI.active = { panel: true, onKey: k => {
      if (k === 'back' || k === 'menu') return close(null);
      const all = btns(), cur = all.indexOf(document.activeElement);
      if (k === 'ok') { if (cur >= 0) all[cur].click(); else all[0]?.focus(); return; }
      if (cur < 0) return all[0]?.focus();
      const r = all[cur].getBoundingClientRect(), dir = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[k]; if (!dir) return;
      let best = null, bd = Infinity;
      for (const b of all) { if (b === all[cur]) continue; const q = b.getBoundingClientRect(), dx = q.left - r.left, dy = q.top - r.top, along = dx * dir[0] + dy * dir[1], across = Math.abs(dx * dir[1] + dy * dir[0]);
        if (along <= 2) continue; const d = along + across * 2; if (d < bd) { bd = d; best = b; } }
      if (best) { best.focus(); if (typeof UIFX !== 'undefined') UIFX.tick(); }
    } };
  });
}

// Meldingsappen: chatbobler fra folk i spillet. Åpning markerer alt som lest.
function messagesPanel() {
  const s = game.save, list = phoneMessages(s), seen = new Set(s.flags.phoneSeen || []);
  return UI.panel('Meldinger', body => {
    body.innerHTML = list.length ? list.map((m, i) => `<div class="msg ${seen.has(m.id) ? '' : 'new'}" style="--i:${i}"><span class="msg-ico">${pixImg(m.ico, 24)}</span><div><b>${esc(m.from)}</b><p>${esc(m.text)}</p></div></div>`).join('')
      : '<p class="muted">Ingen nye meldinger. Ro i innboksen.</p>';
    s.flags.phoneSeen = [...new Set([...(s.flags.phoneSeen || []), ...list.map(m => m.id)])].slice(-60);
    game.autosave();
  });
}
