// V8 A1: trygg synkronisering av lagringen.
// - Treveis sammenslåing ved rev-konflikt: lokal endring mot siste bekreftede serverversjon (base) og serverens nye versjon.
//   Penger, sekk og tellere slås sammen som endringer (server + lokal endring), ikke som blind union.
//   Monstre slås sammen per uid: byttet bort på serveren → borte, mottatt → inn, fanget lokalt → beholdes.
//   Felt som er endret ulikt begge steder: serveren vinner, og begge versjonene tas vare på som sikkerhetskopi.
// - Serveren har siste ord om eierskap (eierloggen) og sier fra om monstre den måtte fjerne.
// - Nettfeil: lokal kopi beholdes, «ikke synkronisert» vises, og nytt forsøk tas automatisk.

const BACKUP_KEY = 'sivingmon-backups-v1';
const MAX_BACKUPS = 5;
const clone = o => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
// Stabil sammenligning (nøkkelrekkefølge og {} mot [] fra PHP spiller ingen rolle)
function stable(v) {
  if (Array.isArray(v)) return v.length ? '[' + v.map(stable).join(',') + ']' : '{}';
  if (v && typeof v === 'object') { const k = Object.keys(v).filter(k => v[k] !== undefined).sort(); return k.length ? '{' + k.map(x => JSON.stringify(x) + ':' + stable(v[x])).join(',') + '}' : '{}'; }
  return JSON.stringify(v === undefined ? null : v);
}
const same = (a, b) => stable(a) === stable(b);
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const isNum = v => typeof v === 'number' && Number.isFinite(v);

// Felt som tilhører enheten du spiller på (posisjon), og felt som er tellere (endringen legges til)
const LOCAL_FIELDS = new Set(['map', 'x', 'y', 'dir', 'respawn', 'skinId', 'tiskProgress']);
const DELTA_PATHS = [/^money$/, /^xp$/, /^bag\.[^.]+$/, /^held\.[^.]+$/, /^stats\.[^.]+$/];
const MAX_PATHS = [/^playTime$/, /\.steps$/, /^xp$|\.xp$/, /\.level$/, /\.friendship$/];
const MON_LISTS = ['party', 'box'];

function merge3(base, local, server, path, ctx) {
  if (same(local, server)) return clone(local);
  if (same(local, base)) return clone(server);
  if (same(server, base)) return clone(local);
  // Begge har endret feltet
  if (isObj(local) && isObj(server)) {
    const out = {}, b = isObj(base) ? base : {};
    for (const k of new Set([...Object.keys(local), ...Object.keys(server)])) {
      const v = merge3(b[k], local[k], server[k], path ? path + '.' + k : k, ctx);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  if (isNum(local) && isNum(server) && DELTA_PATHS.some(r => r.test(path)) && !ctx.inMon) {
    return Math.max(0, server + (local - (isNum(base) ? base : 0)));
  }
  if (isNum(local) && isNum(server) && MAX_PATHS.some(r => r.test(path))) return Math.max(local, server);
  if (Array.isArray(local) && Array.isArray(server) && [...local, ...server].every(v => typeof v !== 'object')) {
    return [...new Set([...server, ...local])];                    // mengder (dex, medaljer, manualer, skins)
  }
  if (local === undefined || server === undefined) {                 // slettet på én side, endret på den andre
    ctx.conflicts.push(path);
    return clone(server === undefined ? local : server);
  }
  ctx.conflicts.push(path);
  return clone(server);
}

// Alle monstre i en lagring, per uid: { mon, where, slot }
function monIndex(save) {
  const idx = new Map();
  if (!save) return idx;
  for (const w of MON_LISTS) (save[w] || []).forEach((m, i) => { if (m && m.uid) idx.set(m.uid, { mon: m, where: w, i }); });
  ((save.daycare && save.daycare.slots) || []).forEach((sl, i) => { if (sl && sl.mon && sl.mon.uid) idx.set(sl.mon.uid, { mon: sl.mon, where: 'daycare', slot: sl, i }); });
  return idx;
}

// Slår sammen lokal lagring med serverens. base = siste serverversjon denne enheten bekreftet (kan mangle).
function mergeSaves(base, local, server) {
  const ctx = { conflicts: [], inMon: false };
  const noBase = !base;
  const B = base || server;   // uten base (lagring fra før V8): denne enheten vinner tall og felt som før, monstre slås sammen og serveren rydder etter eierloggen
  const strip = s => { const o = clone(s) || {}; for (const w of MON_LISTS) delete o[w]; if (o.daycare) delete o.daycare.slots; return o; };
  const out = merge3(strip(B), strip(local), strip(server), '', ctx);
  for (const k of LOCAL_FIELDS) if (local && k in local) out[k] = clone(local[k]);

  const ib = noBase ? new Map() : monIndex(base), il = monIndex(local), is = monIndex(server);
  const received = [], gone = [];
  const keep = new Map();                                             // uid → { mon, where, slot }
  for (const uid of new Set([...il.keys(), ...is.keys()])) {
    const b = ib.get(uid), l = il.get(uid), s = is.get(uid);
    if (l && s) {
      ctx.inMon = true;
      const mon = merge3(b && b.mon, l.mon, s.mon, 'mon', ctx);
      ctx.inMon = false;
      // Plassering: lokal flytting vinner hvis serveren ikke har flyttet den
      const where = b && b.where === l.where ? s.where : l.where;
      const src = where === l.where ? l : s;
      let slot = src.slot ? clone(src.slot) : null;
      if (slot && l.slot && s.slot) slot.steps = Math.max(l.slot.steps || 0, s.slot.steps || 0);
      keep.set(uid, { mon, where, slot, order: where === l.where ? l.i : 100 + s.i });
    } else if (l && !s) {
      if (b && !noBase) gone.push(l.mon);                              // borte på serveren (byttet bort) → borte
      else keep.set(uid, { mon: clone(l.mon), where: l.where, slot: clone(l.slot), order: l.i });   // fanget lokalt
    } else if (s && !l) {
      if (b) continue;                                                 // sluppet eller flyttet bort lokalt → blir borte
      keep.set(uid, { mon: clone(s.mon), where: s.where, slot: clone(s.slot), order: 200 + s.i });
      received.push(s.mon);
    }
  }
  const list = w => [...keep.values()].filter(e => e.where === w).sort((a, b) => a.order - b.order);
  out.party = list('party').map(e => e.mon);
  out.box = list('box').map(e => e.mon);
  out.daycare = Object.assign({ version: 1 }, isObj(out.daycare) ? out.daycare : {}, { slots: list('daycare').map(e => Object.assign(e.slot || { steps: 0 }, { mon: e.mon })) });
  while (out.party.length > 6) out.box.unshift(out.party.pop());
  if (!out.party.length && out.box.length) out.party.push(out.box.shift());
  return { save: out, conflicts: ctx.conflicts, received, gone };
}

// ---------- Sikkerhetskopier ----------
function backupsList() { try { return JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]'); } catch (e) { return []; } }
function backupPush(reason, snapshots) {
  const list = backupsList();
  list.unshift({ at: Date.now(), reason, ...clone(snapshots) });
  while (list.length > MAX_BACKUPS) list.pop();
  try { localStorage.setItem(BACKUP_KEY, JSON.stringify(list)); } catch (e) {
    try { localStorage.setItem(BACKUP_KEY, JSON.stringify(list.slice(0, 1))); } catch (e2) { /* fullt */ }
  }
}

// ---------- Synkstatus ----------
const SYNC_TEXT = { ok: '', pending: 'Lagrer …', offline: 'Ikke synkronisert – prøver igjen', error: 'Ikke synkronisert' };
function setSync(state, detail) {
  game.syncState = state;
  let el = document.getElementById('sync-state');
  if (!el) {
    el = document.createElement('button');
    el.id = 'sync-state'; el.type = 'button'; el.className = 'sync-state';
    el.onclick = () => game.syncServer().catch(e => toast(e.message));
    document.body.appendChild(el);
  }
  el.textContent = SYNC_TEXT[state] || '';
  el.title = detail || (state === 'ok' ? '' : 'Trykk for å prøve igjen');
  el.hidden = !Api.token || state === 'ok' || state === 'pending';
  el.dataset.state = state;
  clearTimeout(game.syncRetry);
  if ((state === 'offline' || state === 'error') && Api.token) game.syncRetry = setTimeout(() => game.syncServer().catch(() => {}), 30000);
}
window.addEventListener('online', () => { if (Api.token && game.save && game.dirty) game.syncServer().catch(() => {}); });

// Monstre serveren fjernet fra lagringen (gamle kopier av byttede monstre, dubletter): fjern dem lokalt også
function applyServerRemovals(removed) {
  if (!removed || !removed.length || !game.save) return;
  const gone = new Set(removed.map(r => r.uid));
  const s = game.save;
  const names = [];
  for (const w of MON_LISTS) s[w] = s[w].filter(m => { if (gone.has(m.uid)) { names.push(monName(m)); return false; } return true; });
  if (s.daycare) s.daycare.slots = s.daycare.slots.filter(sl => !gone.has(sl.mon.uid));
  while (s.party.length > 6) s.box.unshift(s.party.pop());
  if (!s.party.length && s.box.length) s.party.push(s.box.shift());
  if (names.length) toast(`Serveren fjernet ${names.join(', ')}: monsteret er byttet bort eller ligger i et åpent tilbud. Ingenting er slettet på serveren.`);
}
