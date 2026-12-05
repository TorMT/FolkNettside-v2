// V8 C1: Siving-dex med filtre og «hvor og når». Erstatter den enkle listen i game.js og oppslaget i companions.js.
// Fanget: stats, typeforsvar, evne, angrep, utviklingskjede og leveområder. Sett: bilde, type og områder.
// Ukjent: bare nummer. Søk treffer bare navn du kjenner. Spesielle utviklinger: hint, full regel når målet er sett.

// Møtetabell → områdenavn (bygges én gang fra kartene: soner på oververdenen og rom med egne tabeller)
let DEX_HABITAT = null;
function dexHabitats() {
  if (DEX_HABITAT) return DEX_HABITAT;
  const idx = {}, add = (t, name) => { if (!t || !name) return; (idx[t] ||= new Set()).add(name); };
  const ow = getMap(OW);
  for (const z of ow.zones) add(z.table, (typeof REGION_NAMES !== 'undefined' && REGION_NAMES[regionAt(ow, z.x + (z.w >> 1), z.y + (z.h >> 1))]) || null);
  for (const id of Object.keys(MAP_DEFS)) {
    if (id === OW) continue;
    let m; try { m = getMap(id); } catch (e) { continue; }
    for (const z of m.zones || []) add(z.table, m.name || id);
  }
  DEX_HABITAT = idx;
  return idx;
}
// Alle steder en art kan dukke opp i naturen, med vær-/tidsvilkår
function dexWhere(id) {
  const H = dexHabitats(), out = [];
  for (const t of Object.keys(ENCOUNTERS)) {
    const row = encounterRowsRaw(t).find(r => r.species === id);
    if (!row) continue;
    for (const place of H[t] || []) out.push({ place, table: t, min: row.min, max: row.max });
  }
  const seen = new Set();
  return out.filter(o => !seen.has(o.place) && seen.add(o.place));
}
function dexCondition(id) {
  if (WEATHER_POLICY.restricted.includes(id)) return { text: 'Finnes ikke vilt – bare ved utvikling.', never: true };
  const r = spawnRule(id);
  if (!r) return null;
  const w = r.weather.length ? r.weather.map(k => WEATHER_NAMES[k].toLowerCase()).join(' eller ') + ' vær' : '';
  const p = r.period ? (r.period === 'night' ? 'natt' : 'dag') : '';
  return { text: [w, p].filter(Boolean).join(', '), hint: r.hint };
}
const dexAvailableNow = id => dexWhere(id).length > 0 && spawnAllowed(id);
function dexChain(id) {
  // Finn starten av familien, og følg utviklingene videre
  let start = id;
  for (let guard = 0; guard < 5; guard++) { const prev = Object.values(SPECIES).find(sp => sp.evo && sp.evo[1] === start); if (!prev) break; start = prev.id; }
  const chain = [start];
  while (SPECIES[chain[chain.length - 1]].evo && chain.length < 5) chain.push(SPECIES[chain[chain.length - 1]].evo[1]);
  return chain;
}

function dexPanel() {
  const s = game.save, all = Object.values(SPECIES).sort((a, b) => a.id - b.id);
  const st = { filter: 'all', type: '', now: false, q: '' };
  return UI.panel(`Siving-dex – sett ${s.dex.seen.length}, fanget ${s.dex.caught.length}/${all.length}`, body => {
    body.innerHTML = `<div class="dex-tools">
        <div class="row seg" role="group" aria-label="Vis">${[['all', 'Alle'], ['caught', 'Fanget'], ['seen', 'Sett'], ['unseen', 'Ikke sett']].map(([k, t]) => `<button data-f="${k}" class="${k === 'all' ? 'sel' : ''}">${t}</button>`).join('')}</div>
        <select data-type aria-label="Type"><option value="">Alle typer</option>${TYPE_ORDER.map(t => `<option value="${t}">${esc(TYPES[t].name)}</option>`).join('')}</select>
        <label class="check"><input type="checkbox" data-now> Finnes nå (${esc(weatherLabel())})</label>
        <input type="search" data-q placeholder="Søk blant kjente navn" aria-label="Søk"></div>
      <div class="dex" data-list></div>`;
    const list = body.querySelector('[data-list]');
    const render = () => {
      const q = st.q.trim().toLowerCase();
      const shown = all.filter(sp => {
        const seen = s.dex.seen.includes(sp.id), got = s.dex.caught.includes(sp.id);
        if (st.filter === 'caught' && !got) return false;
        if (st.filter === 'seen' && !(seen && !got)) return false;
        if (st.filter === 'unseen' && seen) return false;
        if (st.type && !(seen && sp.types.includes(st.type))) return false;      // typen er bare kjent for sette arter
        if (st.now && !(seen && dexAvailableNow(sp.id))) return false;
        if (q && !(seen && sp.name.toLowerCase().includes(q))) return false;
        return true;
      });
      list.innerHTML = shown.map(sp => {
        const seen = s.dex.seen.includes(sp.id), got = s.dex.caught.includes(sp.id);
        return `<button class="dex-entry ${got ? 'caught' : seen ? 'seen' : ''}" data-dex="${sp.id}" aria-label="${seen ? esc(sp.name) : 'Ukjent art'} nummer ${sp.id}">${seen ? `<canvas width="64" height="64" data-sp="${sp.id}"></canvas>` : '<div class="unknown">?</div>'}<small>#${sp.id} ${seen ? esc(sp.name) : '???'}${sp.legendary && seen ? ' ★' : ''}</small></button>`;
      }).join('') || '<p class="muted">Ingen arter passer filteret.</p>';
      paintMonCanvases(list);
      list.querySelectorAll('[data-dex]').forEach(b => b.onclick = () => dexEntryPanel(+b.dataset.dex));
    };
    body.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { st.filter = b.dataset.f; body.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('sel', x === b)); render(); });
    body.querySelector('[data-type]').onchange = e => { st.type = e.target.value; render(); };
    body.querySelector('[data-now]').onchange = e => { st.now = e.target.checked; render(); };
    body.querySelector('[data-q]').oninput = e => { st.q = e.target.value; render(); };
    render();
  }, { size: 'wide' });
}

function dexEntryPanel(id) {
  const sp = SPECIES[id], s = game.save, seen = s.dex.seen.includes(id), caught = s.dex.caught.includes(id);
  return UI.panel(seen ? `#${id} ${sp.name}` : `#${id} ???`, body => {
    if (!seen) { body.innerHTML = '<p class="muted">Du har ikke sett denne arten ennå.</p>'; return; }
    const stt = RULES.stats(sp, 50, null), ab = ABILITIES[sp.ability];
    const text = DEX_FLAVOR[sp.name] || (caught ? `${sp.name} er registrert, men ingen har skrevet en Dex-tekst om den ennå.` : 'Fang den for å lære mer.');
    const where = dexWhere(id), cond = dexCondition(id), now = dexAvailableNow(id);
    const placeHtml = cond && cond.never ? `<p>${esc(cond.text)}</p>`
      : where.length ? `<ul class="dex-where">${where.map(w => `<li>${esc(w.place)} <small class="muted">lv ${w.min}–${w.max}</small></li>`).join('')}</ul>
        ${cond ? `<p class="small">Bare ved ${esc(cond.text)}. <span class="muted">${esc(cond.hint || '')}</span></p>` : ''}
        <p class="small">${now ? '✅ Kan dukke opp nå' : '⏳ Ikke akkurat nå'} <span class="muted">(${esc(weatherLabel())})</span></p>`
      : '<p class="muted">Ikke funnet i naturen ennå. Kanskje gjennom utvikling, bytte eller en hendelse.</p>';
    // Utviklingskjede: neste steg vises med regel bare når målet er sett; spesielle regler som hint
    const chain = dexChain(id).map(cid => {
      const known = s.dex.seen.includes(cid), r = typeof EVO_BY !== 'undefined' ? EVO_BY[cid] : null;
      const rule = r ? (r.event === 'level' ? `level ${r.minLevel}` : s.dex.seen.includes(r.target) ? `${r.hint} (fra level ${r.minLevel})` : 'på en spesiell måte') : '';
      return `<li>${known ? esc(SPECIES[cid].name) : '???'}${SPECIES[cid].evo ? ` <small class="muted">→ ${esc(rule)}</small>` : ''}</li>`;
    }).join('');
    // Typeforsvar: angrepstyper som gjør ekstra eller lite skade
    const def = TYPE_ORDER.map(t => [t, typeMult(t, sp.types)]).filter(([, m]) => m !== 1).sort((a, b) => b[1] - a[1]);
    body.innerHTML = `<div class="dex-detail"><canvas width="128" height="128" data-sp="${id}"></canvas><div>
      <p>${typeBadges(sp.types)} ${sp.legendary ? '<span class="pill">Legendarisk</span>' : ''}</p>
      <p class="flavor">${esc(text)}</p></div></div>
      <h3>Leveområde</h3>${placeHtml}
      ${caught ? `<h3>Egenskaper</h3>
        <p class="small">Evne: <b>${esc(ab?.name || '–')}</b> – ${esc(ab?.description || '')}</p>
        <p class="small">Ved level 50: ${['hp', 'atk', 'def', 'spatk', 'spdef', 'spd'].map(k => `${STAT_SHORT[k]} ${stt[k]}`).join(' · ')}</p>
        <p class="small">Forsvar: ${def.map(([t, m]) => `${typeBadges([t])} ×${m}`).join(' ') || 'ingen svakheter eller resistenser'}</p>
        <h3>Angrep</h3><p class="small">${sp.learn.map(([lv, mv]) => `${lv}: ${esc(MOVES[mv]?.name || mv)}`).join(' · ')}</p>` : '<p class="muted small">Fang den for å se egenskaper og angrep.</p>'}
      <h3>Utvikling</h3><ul class="dex-chain">${chain}</ul>`;
    paintMonCanvases(body);
  });
}
