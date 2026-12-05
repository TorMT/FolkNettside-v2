// V8 B1: ett utviklingssystem. Alle 52 utviklingsregler fra V7 (normalisert i V8-pakkens data/evolutions.json) går
// gjennom evaluateEvolution(mon, event, ctx). Hendelser: level (faktisk level-opp), friendship, item, trade (bekreftet av
// serveren), tisk_lap, check (åpne laget). Utvikling er aldri tvang: kvalifisering lagres som mon.pendingEvolution og kan
// utsettes og tas senere fra laget. Gjenstander brukes først når utviklingen faktisk skjer.
const EVO_RULES = [{"species":101,"target":102,"minLevel":16,"event":"level","condition":{},"hint":"Utvikles på level 16."},{"species":102,"target":103,"minLevel":34,"event":"level","condition":{},"hint":"Utvikles på level 34."},{"species":104,"target":105,"minLevel":18,"event":"level","condition":{},"hint":"Utvikles på level 18."},{"species":106,"target":107,"minLevel":20,"event":"level","condition":{},"hint":"Utvikles på level 20."},{"species":109,"target":110,"minLevel":25,"event":"weather_level","condition":{"weather":["fog"],"period":"night"},"hint":"Dypglo gløder i mørk tåke."},{"species":113,"target":114,"minLevel":30,"event":"level_at","condition":{"map":"trondheimsfjorden"},"hint":"Hvalen finner åpent farvann."},{"species":201,"target":202,"minLevel":20,"event":"minigame","condition":{"id":"brew"},"hint":"Brygg et vellykket fiktivt brygg."},{"species":203,"target":204,"minLevel":18,"event":"level","condition":{},"hint":"Utvikles på level 18."},{"species":204,"target":205,"minLevel":36,"event":"level","condition":{},"hint":"Utvikles på level 36."},{"species":206,"target":207,"minLevel":24,"event":"level","condition":{},"hint":"Utvikles på level 24."},{"species":209,"target":210,"minLevel":28,"event":"level","condition":{},"hint":"Utvikles på level 28."},{"species":301,"target":302,"minLevel":16,"event":"level","condition":{},"hint":"Utvikles på level 16."},{"species":302,"target":303,"minLevel":34,"event":"level","condition":{},"hint":"Utvikles på level 34."},{"species":304,"target":305,"minLevel":22,"event":"item","condition":{"id":"v7_gear_component"},"hint":"En presisjonskomponent gir nytt drivverk."},{"species":306,"target":307,"minLevel":26,"event":"level","condition":{},"hint":"Utvikles på level 26."},{"species":309,"target":310,"minLevel":32,"event":"level","condition":{},"hint":"Utvikles på level 32."},{"species":401,"target":402,"minLevel":16,"event":"level","condition":{},"hint":"Utvikles på level 16."},{"species":402,"target":403,"minLevel":34,"event":"level","condition":{},"hint":"Utvikles på level 34."},{"species":404,"target":405,"minLevel":28,"event":"level","condition":{},"hint":"Utvikles på level 28."},{"species":406,"target":407,"minLevel":25,"event":"weather_level","condition":{"weather":["thunder"]},"hint":"Spolex merker et kraftig elektrisk felt."},{"species":409,"target":410,"minLevel":26,"event":"level","condition":{},"hint":"Utvikles på level 26."},{"species":501,"target":502,"minLevel":30,"event":"level","condition":{},"hint":"Utvikles på level 30."},{"species":503,"target":504,"minLevel":32,"event":"level","condition":{},"hint":"Utvikles på level 32."},{"species":505,"target":506,"minLevel":24,"event":"level","condition":{},"hint":"Utvikles på level 24."},{"species":508,"target":509,"minLevel":30,"event":"level","condition":{},"hint":"Utvikles på level 30."},{"species":601,"target":602,"minLevel":22,"event":"level","condition":{},"hint":"Utvikles på level 22."},{"species":602,"target":603,"minLevel":40,"event":"level","condition":{},"hint":"Utvikles på level 40."},{"species":605,"target":606,"minLevel":24,"event":"weather_level","condition":{"weather":["rain"],"period":"day"},"hint":"Bjørkis vokser godt i trøndersk regn."},{"species":608,"target":609,"minLevel":32,"event":"level","condition":{},"hint":"Utvikles på level 32."},{"species":611,"target":612,"minLevel":30,"event":"level","condition":{},"hint":"Utvikles på level 30."},{"species":701,"target":702,"minLevel":16,"event":"trade","condition":{},"hint":"En ny eier gir et nytt datasett."},{"species":702,"target":703,"minLevel":38,"event":"level","condition":{},"hint":"Utvikles på level 38."},{"species":704,"target":705,"minLevel":30,"event":"level","condition":{},"hint":"Utvikles på level 30."},{"species":709,"target":710,"minLevel":28,"event":"level","condition":{},"hint":"Utvikles på level 28."},{"species":801,"target":802,"minLevel":34,"event":"level","condition":{},"hint":"Utvikles på level 34."},{"species":803,"target":804,"minLevel":32,"event":"level","condition":{},"hint":"Utvikles på level 32."},{"species":806,"target":807,"minLevel":28,"event":"internships","condition":{"count":3},"hint":"Konsulentkarrieren skyter fart."},{"species":808,"target":809,"minLevel":36,"event":"level","condition":{},"hint":"Utvikles på level 36."},{"species":901,"target":902,"minLevel":32,"event":"level_at","condition":{"map":"sluppen"},"hint":"Pensumspøkelset finner sitt naturlige habitat."},{"species":903,"target":904,"minLevel":38,"event":"level","condition":{},"hint":"Utvikles på level 38."},{"species":907,"target":908,"minLevel":26,"event":"held_item_level","condition":{"id":"kok"},"hint":"Kollektivet har en felles løsningsmappe."},{"species":910,"target":911,"minLevel":40,"event":"level","condition":{},"hint":"Utvikles på level 40."},{"species":1001,"target":1002,"minLevel":28,"event":"weather_level","condition":{"weather":["snow"]},"hint":"Kobbis venter på ordentlig vinter."},{"species":1004,"target":1005,"minLevel":30,"event":"level","condition":{},"hint":"Utvikles på level 30."},{"species":1101,"target":1102,"minLevel":18,"event":"tisk_lap","condition":{"map":"tyholttarnet","skin":"tisk","sameFollower":true},"hint":"Luris har lyst til å løpe en runde rundt tårnet. Det er visst en kleskode."},{"species":1103,"target":1104,"minLevel":16,"event":"friendship","condition":{"minimum":200},"hint":"Mange masker og godt samarbeid."},{"species":1105,"target":1106,"minLevel":18,"event":"night_level","condition":{"map":"samfundet"},"hint":"Fadderling trives best når resten av byen sover."},{"species":1110,"target":1111,"minLevel":22,"event":"friendship","condition":{"minimum":180},"hint":"Teaterlus trenger en god medspiller."},{"species":1201,"target":1202,"minLevel":24,"event":"level","condition":{},"hint":"Utvikles på level 24."},{"species":1203,"target":1204,"minLevel":34,"event":"level","condition":{},"hint":"Utvikles på level 34."},{"species":1205,"target":1206,"minLevel":26,"event":"weather_level","condition":{"weather":["clear"],"period":"day"},"hint":"Fotonis trenger en solskinnsdag."},{"species":1208,"target":1209,"minLevel":38,"event":"level","condition":{},"hint":"Utvikles på level 38."}];
// Regler som trenger systemer spillet ikke har ennå (brygge-minispill, praksisplasser): utvikles på pakkens vanlige level
// til systemet finnes, så arten fortsatt kan fås. Merket i hintet.
const EVO_FALLBACK = { minigame: true, internships: true };
const EVO_BY = Object.fromEntries(EVO_RULES.map(r => [r.species, r]));

// Stedspredikater (V8 data/location_aliases.json) løst mot det faktiske kartet
function evoLocations() {
  const s = game.save, m = curMap(), out = new Set([m.id]);
  const reg = s.map === OW ? regionAt(m, s.x, s.y) : m.region;
  if (reg) out.add(reg);
  if (reg === 'samfundet' || m.region === 'samfundet') out.add('samfundet');
  if (reg === 'sluppen' || m.region === 'sluppen' || /^sluppen/.test(m.id)) out.add('sluppen');
  const z = s.map === OW && typeof encounterZone === 'function' ? encounterZone(m, s.x, s.y) : null;
  if (s.map === OW && (WATER.has(tileAt(m, s.x, s.y)) || (z && ['kystruta', 'dypet', 'dykk'].includes(z.table || z.id)))) out.add('trondheimsfjorden');
  if (typeof tiskRing === 'function' && s.map === OW && tiskRing().some(([x, y]) => x === s.x && y === s.y)) out.add('tyholttarnet');
  return [...out];
}
function evoContext(extra = {}) {
  const w = typeof currentWeather === 'function' ? currentWeather() : { kind: 'clear', period: osloNow().night ? 'night' : 'day' };
  return { weather: w.kind, period: w.period, locations: game.save ? evoLocations() : [], ...extra };
}
// Ren regelsjekk (ingen bivirkninger). Returnerer { to, event, consumeItem } eller null.
function evaluateEvolution(mon, event, ctx = {}) {
  const r = EVO_BY[mon.species];
  if (!r || !mon || mon.hp <= 0 || mon.level < r.minLevel || !SPECIES[r.target]) return null;
  const c = r.condition || {}, level = event === 'level' && ctx.levelIncreased === true, at = loc => (ctx.locations || []).includes(loc);
  if (EVO_FALLBACK[r.event]) {
    const lv = (SPECIES[mon.species].evo || [])[0] || r.minLevel;
    return (event === 'level' || event === 'check') && mon.level >= lv ? { to: r.target, event, consumeItem: null } : null;
  }
  let ok = false;
  switch (r.event) {
    case 'level': ok = level || event === 'check'; break;
    case 'weather_level': ok = level && c.weather.includes(ctx.weather) && (!c.period || c.period === ctx.period); break;
    case 'level_at': ok = level && at(c.map); break;
    case 'night_level': ok = level && ctx.period === 'night' && at(c.map); break;
    case 'held_item_level': ok = level && mon.heldItem === c.id; break;
    case 'friendship': ok = ['friendship', 'level', 'check'].includes(event) && (mon.friendship ?? 0) >= c.minimum; break;
    case 'trade': ok = event === 'trade' && ctx.confirmed === true && ctx.receivedUid === mon.uid && !!ctx.tradeId; break;
    case 'item': ok = event === 'item' && ctx.itemId === c.id && (game.save.bag[c.id] || 0) > 0; break;
    case 'tisk_lap': ok = event === 'tisk_lap' && ctx.validLap === true && ctx.skin === c.skin && ctx.followerUid === mon.uid && ctx.sameFollower === true; break;
  }
  return ok ? { to: r.target, event, consumeItem: r.event === 'item' ? c.id : null } : null;
}
// Lagre kvalifisering (vedvarer til den tas eller arten endres). Returnerer true hvis monsteret nå venter på utvikling.
function markEvolution(mon, event, ctx) {
  const c = evaluateEvolution(mon, event, ctx);
  if (c && !(mon.pendingEvolution && mon.pendingEvolution.to === c.to)) mon.pendingEvolution = { to: c.to, event: c.event, at: Date.now() };
  return !!mon.pendingEvolution;
}
function evoHint(mon) {
  const r = EVO_BY[mon.species];
  if (!r) return null;
  if (EVO_FALLBACK[r.event]) return `Utvikles på level ${(SPECIES[mon.species].evo || [])[0] || r.minLevel}.`;
  return r.hint + (r.minLevel > 1 && r.event !== 'level' ? ` (fra level ${r.minLevel})` : '');
}
// Tilbyr utvikling for et monster som venter. Avslag beholder ventingen (kan tas fra laget senere).
async function offerEvolution(mon, say) {
  const p = mon.pendingEvolution;
  if (!p || !SPECIES[p.to] || mon.hp <= 0) return false;
  const r = EVO_BY[mon.species];
  if (!r || r.target !== p.to) { delete mon.pendingEvolution; return false; }
  if (await UI.choose(`${monName(mon)} er klar til å utvikle seg! La det skje?`, ['Ja', 'Ikke nå']) !== 0) {
    await say(`${monName(mon)} venter. Du kan utvikle den senere fra laget.`); game.autosave(); return false;
  }
  if (r.event === 'item') {
    const id = r.condition.id;
    if (!(game.save.bag[id] > 0)) { await say(`Du trenger ${ITEMS[id]?.name || id}.`); return false; }
    game.save.bag[id]--; if (!game.save.bag[id]) delete game.save.bag[id];   // brukes først nå, ved vellykket utvikling
  }
  delete mon.pendingEvolution;
  await evolve(mon, p.to, say);
  game.autosave();
  return true;
}
