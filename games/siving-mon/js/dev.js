// V16: utviklermodus for admin. Kontoen avgjøres av serveren (login/load svarer admin: true); passordet ligger aldri her.
// F2 eller menyen «Utvikler» åpner panelet. I utviklermodus brukes en egen testlagring i denne nettleseren som aldri sendes
// til serveren (ingen leaderboard, bytter eller dueller); «Normal modus» henter den vanlige lagringen tilbake uten å logge ut.
const DEV_KEY = 'sivingmon-dev-save-v1', DEV_EDITS_KEY = 'sivingmon-dev-edits-v1';
const DEV = { on: false, overlay: false, coords: false, noclip: false, noEncounters: false, weather: null, period: null, month: null, normal: null, paint: null };

// ---------- Testlagring: egen plass, aldri til serveren ----------
(() => {
  const saveLocal = game.saveLocal, syncServer = game.syncServer;
  game.saveLocal = function () {
    if (!DEV.on) return saveLocal.call(this);
    try { localStorage.setItem(DEV_KEY, JSON.stringify({ save: this.save })); } catch (e) { /* fullt */ }
  };
  game.syncServer = function () { return DEV.on ? Promise.resolve() : syncServer.call(this); };
})();
function devEnter() {
  if (!game.admin || DEV.on || !game.save) return;
  game.saveLocal(); game.syncServer().catch(() => {});                      // den vanlige lagringen er trygg før vi bytter
  DEV.normal = { save: clone(game.save), rev: game.rev, base: game.base, dirty: game.dirty };
  let test = null;
  try { test = JSON.parse(localStorage.getItem(DEV_KEY) || 'null'); } catch (e) { /* */ }
  DEV.on = true;
  game.save = game.normalize(test && test.save ? test.save : clone(game.save));
  game.save.flags.dev_test = true;
  devApplyEdits();
  syncWorldState(); game.saveLocal(); devBadge();
  toast('Utviklermodus: testlagring (sendes ikke til serveren).', 'accent');
}
function devLeave(silent) {
  if (!DEV.on) return;
  game.saveLocal();                                                          // lagrer testlagringen
  DEV.on = false; DEV.noclip = false; DEV.noEncounters = false; DEV.paint = null; DEV.weather = DEV.period = DEV.month = null;
  devRevertEdits();
  const n = DEV.normal; DEV.normal = null;
  if (n) { game.save = game.normalize(n.save); game.rev = n.rev; game.base = n.base; game.dirty = n.dirty; }
  syncWorldState(); devBadge();
  if (!silent) toast('Normal modus: den vanlige lagringen er tilbake.');
}
function devBadge() {
  let el = document.getElementById('dev-badge');
  if (!el) { el = document.createElement('div'); el.id = 'dev-badge'; el.className = 'dev-badge'; document.body.appendChild(el); }
  el.hidden = !DEV.on; el.textContent = 'UTVIKLER · testlagring';
}

// ---------- Kroker: kollisjon, tilfeldige kamper, vær/tid ----------
(() => {
  const w = walkable;
  walkable = function (m, x, y) { if (DEV.on && DEV.noclip && game.save && m.id === game.save.map) return x >= 0 && y >= 0 && x < m.w && y < m.h; return w(m, x, y); };
  const r = rollEncounter;
  rollEncounter = function (t) { return DEV.on && DEV.noEncounters ? null : r(t); };
  const cw = currentWeather;
  currentWeather = function () { const x = cw(); if (!DEV.on) return x; return { ...x, kind: DEV.weather || x.kind, period: DEV.period || x.period, source: DEV.weather || DEV.period ? 'utvikler' : x.source }; };
  const sw = simulatedWeather;
  simulatedWeather = function (d) { if (DEV.on && DEV.month) { const dd = new Date(d || Date.now()); dd.setUTCMonth(DEV.month - 1); return sw(dd); } return sw(d); };
  // Kollisjonsbokser, dører, NPC-er og koordinater over kartet
  const dw = drawWorld;
  drawWorld = function (ctx, m, p, ...rest) {
    dw(ctx, m, p, ...rest);
    if (!DEV.on || !(DEV.overlay || DEV.coords)) return;
    const fx = p.x + (p.ox || 0) / TILE, fy = p.y + (p.oy || 0) / TILE;
    const camX = m.w <= VIEW_W ? -Math.floor((VIEW_W - m.w) / 2) : Math.max(0, Math.min(m.w - VIEW_W, fx - Math.floor(VIEW_W / 2)));
    const camY = m.h <= VIEW_H ? -Math.floor((VIEW_H - m.h) / 2) : Math.max(0, Math.min(m.h - VIEW_H, fy - Math.floor(VIEW_H / 2)));
    ctx.save(); ctx.font = '9px monospace';
    for (let y = Math.floor(camY); y < camY + VIEW_H + 1; y++) for (let x = Math.floor(camX); x < camX + VIEW_W + 1; x++) {
      if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue;
      const px = (x - camX) * TILE, py = (y - camY) * TILE, o = m.objects[x + ',' + y];
      if (DEV.overlay) {
        const c = o && (o.type === 'warp' || o.type === 'portal') ? 'rgba(59,130,246,.45)' : o && o.type === 'npc' ? 'rgba(234,179,8,.45)'
          : o && o.type === 'event' ? 'rgba(168,85,247,.35)' : !w(m, x, y) ? 'rgba(239,68,68,.28)' : null;
        if (c) { ctx.fillStyle = c; ctx.fillRect(px, py, TILE, TILE); }
        if (regionLock(m, x, y)) { ctx.strokeStyle = 'rgba(239,68,68,.9)'; ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4); }
      }
      if (DEV.coords && x % 5 === 0 && y % 5 === 0) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText(`${x},${y}`, px + 1, py + 9); }
    }
    if (DEV.coords) { ctx.fillStyle = 'rgba(15,23,42,.85)'; ctx.fillRect(4, 4, 230, 18); ctx.fillStyle = '#fde68a'; ctx.font = '12px monospace'; ctx.fillText(`${m.id} ${p.x},${p.y} lvl ${game.save.lvl || 0} ${regionAt(m, p.x, p.y) || ''}`, 8, 17); }
    ctx.restore();
  };
})();

// ---------- Kartendringer fra panelet (lagres i nettleseren, kan eksporteres) ----------
function devEdits() { try { return JSON.parse(localStorage.getItem(DEV_EDITS_KEY) || '{"tiles":[],"npcs":{},"dialog":{}}'); } catch (e) { return { tiles: [], npcs: {}, dialog: {} }; } }
function devSaveEdits(e) { try { localStorage.setItem(DEV_EDITS_KEY, JSON.stringify(e)); } catch (x) { /* */ } }
// Malte fliser gjelder bare i utviklermodus: legges på når modusen startes, og originalen settes tilbake ved normal modus
const DEV_ORIG = new Map();
function devSetTile(map, x, y, ch) {
  const m = getMap(map), k = `${map},${x},${y}`;
  if (!m.tiles[y] || x >= m.w) return;
  if (!DEV_ORIG.has(k)) DEV_ORIG.set(k, m.tiles[y][x]);
  m.tiles[y][x] = ch;
}
function devApplyEdits() { for (const t of devEdits().tiles) { try { devSetTile(t.map, t.x, t.y, t.ch); } catch (e) { /* kart finnes ikke lenger */ } } }
function devRevertEdits() { for (const [k, ch] of DEV_ORIG) { const [map, x, y] = k.split(','); try { getMap(map).tiles[+y][+x] = ch; } catch (e) { /* */ } } DEV_ORIG.clear(); }

// ---------- Panelet ----------
const DEV_TABS = [['world', 'Verden'], ['party', 'Lag og ting'], ['battle', 'Kamp'], ['weather', 'Vær og tid'], ['story', 'Historie'], ['qa', 'Kontroll'], ['save', 'Data']];
let devTab = 'world';
function devPanel() {
  if (!game.admin) return;
  return UI.panel('Utviklerpanel', (body, close) => {
    let s = game.save;
    const opt = (list, sel) => list.map(([v, t]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(t)}</option>`).join('');
    const sp = Object.values(SPECIES).sort((a, b) => a.id - b.id).map(x => [x.id, `#${x.id} ${x.name}`]);
    const html = {
      world: () => `<p><button data-a="mode">${DEV.on ? '↩ Normal modus' : '🛠️ Start utviklermodus (testlagring)'}</button></p>
        <label class="check"><input type="checkbox" data-t="overlay" ${DEV.overlay ? 'checked' : ''}> Vis kollisjon, dører, NPC-er og låser</label>
        <label class="check"><input type="checkbox" data-t="coords" ${DEV.coords ? 'checked' : ''}> Vis koordinater</label>
        <label class="check"><input type="checkbox" data-t="noclip" ${DEV.noclip ? 'checked' : ''}> Gå gjennom alt (kollisjon av)</label>
        <label class="check"><input type="checkbox" data-t="noEncounters" ${DEV.noEncounters ? 'checked' : ''}> Ingen tilfeldige kamper</label>
        <h3>Teleport</h3><div class="row"><select data-map>${opt(Object.keys(MAP_DEFS).sort().map(id => [id, `${id} – ${MAP_DEFS[id].name || ''}`]), s.map)}</select>
        <input data-x type="number" placeholder="x" style="width:70px"><input data-y type="number" placeholder="y" style="width:70px"><button data-a="tp">Teleporter</button></div>
        <div class="row"><select data-reg>${opt(OW_REGIONS.map(r => [r[0], (REGION_NAMES[r[0]] || r[0])]), '')}</select><button data-a="tpreg">Til område</button></div>
        <h3>Rediger kart</h3><p class="small muted">Velg en flis og klikk på kartet for å male (lagres som testendring, eksporteres under Data). Grunnflater: . gress, q sti, T tre, ~ vann, B bygg, # vegg.</p>
        <div class="row"><select data-tile>${opt(Object.keys(TILES).map(k => [k, `${k} – ${TILES[k].name || ''}`]), DEV.paint || '')}</select><button data-a="paint">${DEV.paint ? 'Stopp maling' : 'Mal med flis'}</button></div>
        <p class="small"><a href="dev/editor/index.html" target="_blank" rel="noopener">Åpne V11-karteditoren (offline, alle 89 kart)</a></p>`,
      party: () => `<h3>Gi monster</h3><div class="row"><select data-sp>${opt(sp, '')}</select><input data-lv type="number" value="20" min="1" max="100" style="width:70px">
        <label class="check"><input type="checkbox" data-shiny> Shiny</label><button data-a="give">Gi</button></div>
        <h3>Lederen (${esc(monName(s.party[0]))})</h3><div class="row"><input data-setlv type="number" value="${s.party[0].level}" min="1" max="100" style="width:70px"><button data-a="setlv">Sett level</button>
        <button data-a="shiny">Gjør shiny</button><button data-a="evo">Tving utvikling</button><button data-a="heal">Helbred laget</button></div>
        <div class="row"><select data-st>${opt([['', 'ingen'], ...Object.keys(STATUS).map(k => [k, STATUS[k].name])], '')}</select><button data-a="status">Sett status</button></div>
        <h3>Gjenstander, penger og XP</h3><div class="row"><select data-item>${opt(Object.keys(ITEMS).map(k => [k, ITEMS[k].name]), '')}</select><input data-n type="number" value="5" style="width:60px"><button data-a="item">Gi</button></div>
        <div class="row"><button data-a="money">+10 000 kr</button><button data-a="xp">+500 studentnivå-XP</button></div>
        <h3>Medaljer</h3><div class="row">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<label class="check"><input type="checkbox" data-medal="gym${n}" ${s.medals.includes('gym' + n) ? 'checked' : ''}> ${n}</label>`).join('')}</div>`,
      battle: () => `<h3>Testkamp</h3><div class="row"><select data-bsp>${opt(sp, 101)}</select><input data-blv type="number" value="20" style="width:70px">
        <select data-mv>${opt([['', 'motstanderens vanlige angrep'], ...Object.keys(MOVES).sort().map(k => [k, MOVES[k].name])], '')}</select><button data-a="battle">Start</button></div>
        <p class="small muted">Velg et angrep for å la motstanderen bare bruke det (test animasjon og status). Kampfart settes under Innstillinger.</p>`,
      weather: () => `<div class="row">Vær: <select data-w>${opt([['', 'ekte/simulert'], ...Object.keys(WEATHER_NAMES).map(k => [k, WEATHER_NAMES[k]])], DEV.weather || '')}</select>
        Tid: <select data-p>${opt([['', 'ekte'], ['day', 'dag'], ['night', 'natt']], DEV.period || '')}</select>
        Måned (simulert vær): <select data-mo>${opt([['', 'nå'], ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => [String(n), String(n)])], DEV.month ? String(DEV.month) : '')}</select></div>
        <p>Nå: ${esc(weatherLabel())}</p>`,
      story: () => `<h3>Flagg</h3><div class="row"><input data-flag placeholder="flaggnavn" list="dev-flags"><button data-a="flagon">Sett</button><button data-a="flagoff">Fjern</button></div>
        <datalist id="dev-flags">${Object.keys(s.flags).concat(MAIN_GOALS.map(g => g.flag).filter(Boolean)).map(f => `<option value="${esc(f)}">`).join('')}</datalist>
        <p class="small muted">Hovedmål nå: ${esc(currentMainGoal()?.title || 'ferdig')}</p>
        <h3>Hendelser og mellomsekvenser</h3><div class="row"><input data-evq placeholder="søk (f.eks. tisk, prolog, mbk)"><select data-ev></select><button data-a="run">Kjør</button></div>`,
      qa: () => `<p><button data-a="reach">Nåbarhet 0–8 medaljer</button><button data-a="rooms">Alle rom: inn/ut</button><button data-a="enc">Møtetabeller i alt vær</button><button data-a="quests">Oppdrag og låser</button></p><pre class="dev-out" data-out></pre>`,
      save: () => `<p><button data-a="exsave">Eksporter lagring</button><label class="button">Importer lagring <input type="file" data-imp accept="application/json" hidden></label></p>
        <p><button data-a="exmap">Eksporter kart (aktivt kart)</button><button data-a="exedits">Eksporter kartendringer</button><button data-a="clredits">Nullstill kartendringer</button></p>
        <p><button data-a="devreset">Ny testlagring fra vanlig lagring</button></p><p class="small muted">Import og endringer gjelder testlagringen i utviklermodus.</p>`,
    };
    const render = () => {
      s = game.save;   // testlagringen byttes inn når utviklermodus startes
      body.innerHTML = `<div class="row seg dev-tabs">${DEV_TABS.map(([k, t]) => `<button data-tab="${k}" class="${k === devTab ? 'sel' : ''}">${t}</button>`).join('')}</div>
        ${DEV.on ? '' : '<p class="small warn">Start utviklermodus (Verden) for å endre noe. Endringer gjøres bare i testlagringen.</p>'}<div class="dev-body">${html[devTab]()}</div>`;
      body.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { devTab = b.dataset.tab; render(); });
      body.querySelectorAll('[data-t]').forEach(i => i.onchange = () => { DEV[i.dataset.t] = i.checked; if (!DEV.on && i.checked) devEnter(); });
      const v = sel => body.querySelector(sel)?.value;
      const need = () => { if (!DEV.on) { toast('Start utviklermodus først.'); return false; } return true; };
      const out = t => { const o = body.querySelector('[data-out]'); if (o) o.textContent = t; };
      const act = {
        mode: () => { DEV.on ? devLeave() : devEnter(); render(); },
        tp: async () => { if (!need()) return; const id = v('[data-map]'), m = getMap(id); const a = m.anchors.entry || Object.values(m.anchors)[0] || { x: 1, y: 1 };
          close(); await warpTo(id, +v('[data-x]') || a.x, +v('[data-y]') || a.y, 'down'); },
        tpreg: async () => { if (!need()) return; const r = OW_REGIONS.find(r => r[0] === v('[data-reg]')), m = getMap(OW);
          for (let i = 0; i < r[3] * r[4]; i++) { const x = r[1] + (i % r[3]), y = r[2] + Math.floor(i / r[3]); if (walkable(m, x, y) && !objAt(m, x, y)) { close(); await warpTo(OW, x, y, 'down'); return; } } },
        paint: () => { if (!need()) return; DEV.paint = DEV.paint ? null : v('[data-tile]'); toast(DEV.paint ? `Klikk på kartet for å male «${DEV.paint}».` : 'Maling av.'); render(); },
        give: () => { if (!need()) return; const m = createMon(+v('[data-sp]'), +v('[data-lv]') || 5, s.name); if (body.querySelector('[data-shiny]').checked) m.shiny = true; game.addMon(m); game.autosave(); toast(`${monName(m)} lagt til.`); },
        setlv: () => { if (!need()) return; const m = s.party[0], l = Math.max(1, Math.min(100, +v('[data-setlv]'))); m.level = l; m.xp = xpForLevel(l); m.hp = maxHp(m); game.autosave(); toast(`Level ${l}.`); },
        shiny: () => { if (!need()) return; s.party[0].shiny = true; game.autosave(); toast('Shiny!'); },
        evo: async () => { if (!need()) return; const m = s.party[0], r = typeof EVO_BY !== 'undefined' && EVO_BY[m.species], to = r ? r.target : SPECIES[m.species].evo?.[1];
          if (!to) return toast('Arten utvikler seg ikke.'); close(); await withBusy(() => evolve(m, to, t => UI.say(t))); game.autosave(); },
        heal: () => { if (!need()) return; healAll(s.party); game.autosave(); toast('Helbredet.'); },
        status: () => { if (!need()) return; const m = s.party[0], st = v('[data-st]') || null; m.status = st; m.statusTurns = st === 'frost' || st === 'sleep' ? 2 : 0; game.autosave(); },
        item: () => { if (!need()) return; const k = v('[data-item]'); s.bag[k] = (s.bag[k] || 0) + (+v('[data-n]') || 1); game.autosave(); toast(`${ITEMS[k].name} gitt.`); },
        money: () => { if (!need()) return; s.money += 10000; game.autosave(); },
        xp: () => { if (!need()) return; game.gainPlayerXp(500); game.autosave(); },
        battle: async () => { if (!need()) return; const e = createMon(+v('[data-bsp]'), +v('[data-blv]') || 20, 'Test'), mv = v('[data-mv]');
          if (mv) { e.moves = [mv]; e.pp = { [mv]: MOVES[mv].pp }; } close(); await withBusy(() => runBattle({ team: [e], trainerName: 'Testmotstander' })); healAll(s.party); },
        flagon: () => { if (!need()) return; const f = v('[data-flag]'); if (f) { s.flags[f] = true; syncWorldState(); game.autosave(); toast(`${f} satt.`); } },
        flagoff: () => { if (!need()) return; const f = v('[data-flag]'); if (f) { delete s.flags[f]; syncWorldState(); game.autosave(); toast(`${f} fjernet.`); } },
        run: async () => { if (!need()) return; const id = v('[data-ev]'); if (!id) return; close(); await withBusy(() => runEvent(id, {})); game.autosave(); },
        reach: () => out(devReach()), rooms: async () => out(await devRooms()), enc: () => out(devEncounters()), quests: () => out(devQuests()),
        exsave: () => devDownload(`siving-mon-${DEV.on ? 'test' : 'vanlig'}-lagring.json`, game.save),
        exmap: () => { const m = curMap(); devDownload(`kart-${m.id}.json`, { id: m.id, w: m.w, h: m.h, tiles: m.tiles.map(r => r.join('')), anchors: m.anchors,
          objects: Object.values(m.objects).map(o => ({ type: o.type, x: o.x, y: o.y, talk: typeof o.talk === 'string' ? o.talk : undefined, to: o.to, event: o.event, trainer: o.trainer })) }); },
        exedits: () => devDownload('kartendringer.json', devEdits()),
        clredits: () => { devSaveEdits({ tiles: [], npcs: {}, dialog: {} }); devRevertEdits(); toast('Kartendringer nullstilt.'); },
        devreset: () => { if (!need()) return; game.save = game.normalize(clone(DEV.normal.save)); game.save.flags.dev_test = true; syncWorldState(); game.saveLocal(); toast('Ny testlagring.'); },
      };
      body.querySelectorAll('[data-a]').forEach(b => b.onclick = () => act[b.dataset.a]?.());
      body.querySelectorAll('[data-medal]').forEach(c => c.onchange = () => { if (!need()) { c.checked = !c.checked; return; }
        s.medals = s.medals.filter(g => g !== c.dataset.medal); if (c.checked) s.medals.push(c.dataset.medal); s.medals.sort(); syncWorldState(); game.autosave(); });
      const wsel = (sel, k, f = x => x || null) => { const e = body.querySelector(sel); if (e) e.onchange = () => { if (!need()) return; DEV[k] = f(e.value); render(); }; };
      wsel('[data-w]', 'weather'); wsel('[data-p]', 'period'); wsel('[data-mo]', 'month', x => (x ? +x : null));
      const evq = body.querySelector('[data-evq]'), evs = body.querySelector('[data-ev]');
      if (evq) { const fill = () => { const q = evq.value.toLowerCase(); evs.innerHTML = opt(Object.keys(EVENTS).filter(k => k.toLowerCase().includes(q)).sort().slice(0, 200).map(k => [k, k]), ''); }; evq.oninput = fill; fill(); }
      const imp = body.querySelector('[data-imp]');
      if (imp) imp.onchange = async () => { if (!need()) return; try { const j = JSON.parse(await imp.files[0].text()); game.save = game.normalize(j.save || j); game.save.flags.dev_test = true; syncWorldState(); game.saveLocal(); toast('Importert til testlagringen.'); } catch (e) { toast('Ugyldig fil: ' + e.message); } };
    };
    render();
  }, { size: 'wide' });
}
function devDownload(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ---------- Automatiske kontroller ----------
function devReach() {
  const m = getMap(OW), start = Object.values(m.objects).find(o => o.type === 'warp' && o.to === 'hybel');
  const saved = { medals: game.save.medals, ab: WORLD_STATE.abilities }, lines = [];
  for (let k = 0; k <= 8; k++) {
    game.save.medals = ['gym1', 'gym2', 'gym3', 'gym4', 'gym5', 'gym6', 'gym7', 'gym8'].slice(0, k);
    WORLD_STATE.abilities = new Set(Object.entries(FIELD).filter(([, f]) => game.save.medals.includes(f.badge)).map(([id]) => id));
    const seen = new Set(), q = [[start.x, start.y + 1, 0]], regs = new Set();
    seen.add(`${start.x},${start.y + 1},0`);
    while (q.length) { const [x, y, l] = q.shift(); const r = regionAt(m, x, y); if (r) regs.add(r);
      for (const dir of ['up', 'down', 'left', 'right']) { const [dx, dy] = DIRV[dir], nx = x + dx, ny = y + dy; if (!walkable(m, nx, ny)) continue;
        const nl = levelMove(m, { x, y, lvl: l }, nx, ny, dir); if (nl === null || regionLock(m, nx, ny)) continue; const kk = `${nx},${ny},${nl}`; if (seen.has(kk)) continue; seen.add(kk); q.push([nx, ny, nl]); } }
    lines.push(`${k} medaljer: ${seen.size} ruter · ${[...regs].filter(r => !r.startsWith('rute_')).sort().join(', ')}`);
  }
  game.save.medals = saved.medals; WORLD_STATE.abilities = saved.ab;
  return lines.join('\n');
}
async function devRooms() {
  if (typeof V9_CONTENT === 'undefined') return 'Ingen V9-rom.';
  const bad = [];
  for (const a of V9_CONTENT.areas) {
    const pm = getMap(a.parent), door = pm.objects[a.door.join(',')];
    if (!door || door.type !== 'warp') { bad.push(`${a.id}: mangler dør`); continue; }
    const m = getMap(a.id), ex = Object.values(m.objects).find(o => o.type === 'warp' && o.to === a.parent);
    if (!ex) bad.push(`${a.id}: mangler utgang`);
    if (!pm.anchors[a.id + '_return']) bad.push(`${a.id}: mangler returanker`);
  }
  return `${V9_CONTENT.areas.length} rom kontrollert. ${bad.length ? 'Avvik:\n' + bad.join('\n') : 'Ingen avvik.'}`;
}
function devEncounters() {
  const out = [];
  for (const w of Object.keys(WEATHER_NAMES)) for (const p of ['day', 'night']) {
    const empty = Object.keys(ENCOUNTERS).filter(t => !encounterRows(t, { kind: w, period: p }).length);
    if (empty.length) out.push(`${w}/${p}: tomme tabeller ${empty.join(', ')}`);
  }
  const wild = Object.keys(ENCOUNTERS).some(t => encounterRows(t, { kind: 'rain', period: 'night' }).some(r => WEATHER_POLICY.restricted.includes(r.species)));
  return (out.join('\n') || 'Ingen tomme møtetabeller i noe vær.') + (wild ? '\nFEIL: spesialutviklede arter vilt!' : '\nIngen spesialutviklede arter vilt.');
}
function devQuests() {
  const s = game.save;
  return MAIN_GOALS.map((g, i) => `${i < mainGoalIndex(s) ? '✓' : i === mainGoalIndex(s) ? '→' : ' '} ${g.title}${g.badge ? ` (medalje ${g.badge})` : ''}${g.flag ? ` [${g.flag}]` : ''}`).join('\n')
    + '\n\nRegionlåser: ' + Object.entries(REGION_LOCK).map(([r, [n]]) => `${REGION_NAMES[r] || r} ${s.medals.length >= n ? 'åpen' : 'låst (' + n + ')'}`).join(' · ');
}

// ---------- Tastatur og klikk ----------
window.addEventListener('keydown', e => {
  if (e.key === 'F2' && game.admin && game.save) { e.preventDefault(); if (!document.getElementById('panel')?.hidden && document.querySelector('#panel .dev-tabs')) return; devPanel(); }
});
document.addEventListener('click', e => {
  if (!DEV.on || !DEV.paint || !game.save) return;
  const cv = e.target.closest && e.target.closest('canvas#world, #world canvas, canvas');
  if (!cv || cv.closest('#panel') || cv.closest('#battle')) return;
  const r = cv.getBoundingClientRect(), m = curMap();
  const fx = game.save.x, fy = game.save.y;
  const camX = m.w <= VIEW_W ? -Math.floor((VIEW_W - m.w) / 2) : Math.max(0, Math.min(m.w - VIEW_W, fx - Math.floor(VIEW_W / 2)));
  const camY = m.h <= VIEW_H ? -Math.floor((VIEW_H - m.h) / 2) : Math.max(0, Math.min(m.h - VIEW_H, fy - Math.floor(VIEW_H / 2)));
  const x = Math.floor((e.clientX - r.left) / r.width * VIEW_W + camX), y = Math.floor((e.clientY - r.top) / r.height * VIEW_H + camY);
  if (x < 0 || y < 0 || x >= m.w || y >= m.h) return;
  devSetTile(m.id, x, y, DEV.paint);
  const ed = devEdits(); ed.tiles = ed.tiles.filter(t => !(t.map === m.id && t.x === x && t.y === y)); ed.tiles.push({ map: m.id, x, y, ch: DEV.paint }); devSaveEdits(ed);
});
