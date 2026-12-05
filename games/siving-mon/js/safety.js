// V8 A2: ingen softlock. Hvis laget endres (bytte, pensjonat, utvikling, angrep glemt) slik at du står et sted du ikke kommer
// deg bort fra (f.eks. på vannet uten Fremdrift, eller i en lomme bak et hinder), kan du gå tilbake til siste trygge sted:
// stedet du sist hentet deg inn (RAPIDO/hybelen), som du alltid har besøkt. Ingen helbredelse, ingen oppdagelser, ingen belønning.
// Vises bare når det faktisk ikke finnes noen vei videre. Overstyring, buss og dette tilbudet omgår aldri regionlåsene.

const SAFETY = { maxStates: 80000, cache: null, notified: null, last: 0 };

// Finnes det en vei herfra til siste trygge sted, eller til en dør/utgang? Bruker de samme reglene som step():
// gåbare ruter med dagens evner, nivåer (platå/trapp/bro) og regionlåser.
function returnPathExists(m, sx, sy, slvl) {
  const s = game.save, home = s.respawn || {};
  const key = (x, y, l) => (y * m.w + x) * 2 + (l ? 1 : 0);
  const seen = new Set([key(sx, sy, slvl)]), q = [[sx, sy, slvl || 0]];
  const exit = (x, y) => {
    if (home.map === m.id && home.x === x && home.y === y) return true;
    const o = objAt(m, x, y);
    return !!(o && (o.type === 'warp' || o.type === 'portal') && o.to && (!o.cond || o.cond(stateHelpers(m))));
  };
  while (q.length) {
    const [x, y, l] = q.shift();
    if (exit(x, y)) return true;
    if (seen.size > SAFETY.maxStates) return true;   // stort område: ikke strandet
    for (const dir of ['up', 'down', 'left', 'right']) {
      const [dx, dy] = DIRV[dir], nx = x + dx, ny = y + dy;
      if (!walkable(m, nx, ny)) continue;
      const nl = levelMove(m, { x, y, lvl: l }, nx, ny, dir);
      if (nl === null || regionLock(m, nx, ny)) continue;
      const k = key(nx, ny, nl);
      if (seen.has(k)) continue;
      seen.add(k); q.push([nx, ny, nl]);
    }
  }
  return false;
}
function safetyKey() { const s = game.save; return `${s.map}|${s.x},${s.y}|${s.lvl || 0}|${[...WORLD_STATE.abilities].sort()}`; }
function isStranded() {
  const s = game.save;
  if (!s || !s.respawn) return false;
  const k = safetyKey();
  if (SAFETY.cache && SAFETY.cache.k === k) return SAFETY.cache.v;
  const m = curMap();
  const v = !(s.map === s.respawn.map && s.x === s.respawn.x && s.y === s.respawn.y) && !returnPathExists(m, s.x, s.y, s.lvl || 0);
  SAFETY.cache = { k, v };
  return v;
}
function safePlaceName() {
  const r = game.save.respawn;
  if (!r) return 'hybelen';
  const m = getMap(r.map);
  return (r.map === OW ? (typeof REGION_NAMES !== 'undefined' ? REGION_NAMES[regionAt(m, r.x, r.y)] : null) : m.name) || m.name || 'siste trygge sted';
}
// Kalles fra spill-løkka. Sjekker høyst én gang i sekundet, og bare når posisjon, kart eller evner har endret seg.
function safetyTick(now) {
  if (!game.save || game.busy || UI.active || now - SAFETY.last < 1000) return;
  SAFETY.last = now;
  syncWorldState();
  if (isStranded() && SAFETY.notified !== SAFETY.cache.k) {
    SAFETY.notified = SAFETY.cache.k;
    toast('Du kommer deg ikke videre herfra med laget du har nå. Åpne menyen og velg «Tilbake til trygt sted».');
  }
}
async function returnToSafety() {
  const s = game.save;
  if (!isStranded()) return UI.say('Det finnes en vei videre herfra, så du trenger ikke hjelp.');
  const pick = await UI.choose(`Gå tilbake til ${safePlaceName()}? Du blir ikke helbredet.`, ['Ja, gå tilbake', 'Nei']);
  if (pick !== 0) return;
  const r = s.respawn;
  s.cycling = false; s.lvl = 0;
  await warpTo(r.map, r.x, r.y, 'down');
  SAFETY.cache = null;
  game.autosave();
}
