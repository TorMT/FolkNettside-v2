// V8 B2/B3: tid og vær i Trondheim, og én felles møte-pipeline.
// Vær: serverens MET-varsel (sivingmon.php?action=weather, felles cache, maks hver 30. min). Uten fersk verdi (maks 3 timer)
// brukes deterministisk simulert vær ut fra Oslo-dato og halvtime, tydelig merket «simulert». Ingen posisjon spørres om.
// Dag 06–20, natt 20–06 (Europe/Oslo, med sommertid).
// Møter: arter med spesialutvikling finnes aldri vilt; vær-/tidsarter bare når vilkåret er oppfylt; tom liste = intet møte.
const WEATHER_POLICY = {"restricted":[110,114,202,305,407,606,702,807,902,908,1002,1102,1104,1106,1111,1206],"rules":[{"species":109,"weather":["fog","rain"],"period":"night","hint":"Dypglo lokkes av mørke og dårlig sikt."},{"species":111,"weather":["rain"],"period":null,"hint":"Brennmanet driver inn med regnet."},{"species":604,"weather":["rain"],"period":null,"hint":"Mosegrodd trenger fuktighet."},{"species":611,"weather":["rain"],"period":null,"hint":"Soppolin liker våt skogbunn."},{"species":612,"weather":["rain"],"period":null,"hint":"Mykorrhiza kommer frem etter regn."},{"species":1003,"weather":["snow"],"period":null,"hint":"Rimfrostling dukker opp i snø."},{"species":1007,"weather":["snow","sleet"],"period":null,"hint":"Trondheimsglatt oppstår når bakken blir glatt."},{"species":1004,"weather":["snow","sleet"],"period":null,"hint":"Isflak trives i vintervær."},{"species":1005,"weather":["snow","sleet"],"period":null,"hint":"Isbryterus følger vinterværet."},{"species":901,"weather":[],"period":"night","hint":"Pensumspøkelse hjemsøker lesesalen om natten."},{"species":905,"weather":[],"period":"night","hint":"Kaffeskygge holder seg unna dagslys."},{"species":907,"weather":[],"period":"night","hint":"Hybelrotte leter etter mat om natten."},{"species":1108,"weather":[],"period":"day","hint":"Kantinemåke patruljerer i lunsjtiden."},{"species":1205,"weather":["clear"],"period":"day","hint":"Fotonis følger sollyset."},{"species":412,"weather":["thunder"],"period":null,"hint":"Kortslutt følger tordenvær."},{"species":512,"weather":["clear"],"period":"day","hint":"Solskinnsgnom lever opp til navnet."}]};
const ENCOUNTER_ADDITIONS = [{"species":1001,"table":"munkholmen","minLevel":28,"maxLevel":38,"weight":9},{"species":1001,"table":"dykk","minLevel":18,"maxLevel":28,"weight":5},{"species":612,"table":"aarhonen","minLevel":37,"maxLevel":41,"weight":3},{"species":1003,"table":"munkholmen","minLevel":30,"maxLevel":40,"weight":8},{"species":1004,"table":"munkholmen","minLevel":30,"maxLevel":40,"weight":8},{"species":1006,"table":"munkholmen","minLevel":30,"maxLevel":40,"weight":8},{"species":1007,"table":"munkholmen","minLevel":30,"maxLevel":40,"weight":8},{"species":1008,"table":"munkholmen","minLevel":30,"maxLevel":40,"weight":8}];
const WEATHER_NAMES = { clear: 'Klart', cloudy: 'Overskyet', rain: 'Regn', fog: 'Tåke', snow: 'Snø', sleet: 'Sludd', thunder: 'Torden' };
const WEATHER_ICON = { clear: '☀️', cloudy: '☁️', rain: '🌧️', fog: '🌫️', snow: '❄️', sleet: '🌨️', thunder: '⛈️' };
const WEATHER_KEY = 'sivingmon-weather-v1';
const WEATHER_MAX_AGE = 3 * 3600 * 1000, WEATHER_POLL = 30 * 60 * 1000;
let weatherCache = (() => { try { return JSON.parse(localStorage.getItem(WEATHER_KEY) || 'null'); } catch (e) { return null; } })();
let weatherNext = 0;

// Deterministisk «vær» per halvtime når ekte varsel mangler: samme for alle spillere, avhenger av måned (snø om vinteren)
function simulatedWeather(date = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Oslo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(date).map(x => [x.type, x.value]));
  const slot = `${p.year}${p.month}${p.day}${p.hour}${+p.minute < 30 ? 0 : 1}`;
  let h = 2166136261; for (const ch of slot) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  const month = +p.month, winter = month <= 3 || month >= 11;
  const table = winter ? [['snow', 25], ['sleet', 10], ['cloudy', 30], ['clear', 15], ['fog', 10], ['rain', 10]]
    : [['rain', 28], ['cloudy', 30], ['clear', 25], ['fog', 10], ['thunder', 7]];
  let r = h % table.reduce((a, [, w]) => a + w, 0);
  for (const [k, w] of table) { if (r < w) return k; r -= w; }
  return 'cloudy';
}
function currentWeather() {
  const now = Date.now(), period = osloNow().night ? 'night' : 'day';
  maybeFetchWeather(now);
  if (weatherCache && weatherCache.weather && now - weatherCache.fetchedAt < WEATHER_MAX_AGE) {
    return { kind: weatherCache.weather, period, source: 'met', asOf: weatherCache.asOf, fetchedAt: weatherCache.fetchedAt };
  }
  return { kind: simulatedWeather(), period, source: 'simulert' };
}
function maybeFetchWeather(now) {
  if (now < weatherNext || typeof Api === 'undefined' || typeof API_URL === 'undefined' || !API_URL) return;
  weatherNext = now + WEATHER_POLL;
  Api.call('weather').then(r => {
    if (!r || !WEATHER_NAMES[r.weather]) return;
    weatherCache = { weather: r.weather, symbol: r.symbol || '', asOf: r.asOf || null, fetchedAt: (r.fetchedAt || 0) * 1000 || now };
    try { localStorage.setItem(WEATHER_KEY, JSON.stringify(weatherCache)); } catch (e) { /* privat modus */ }
  }).catch(() => { weatherNext = now + 5 * 60 * 1000; });
}
function weatherLabel(w = currentWeather()) {
  const t = w.source === 'utvikler' ? 'utvikler' : w.source === 'met' ? `MET-varsel${w.asOf ? ' ' + new Date(w.asOf).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Oslo' }) : ''}` : 'simulert';
  return `${WEATHER_ICON[w.kind] || ''} ${WEATHER_NAMES[w.kind] || w.kind} · ${w.period === 'night' ? 'natt' : 'dag'} (${t})`;
}
// Vilkåret for en vær-/tidsart (null = alltid)
function spawnRule(species) { return WEATHER_POLICY.rules.find(r => r.species === species) || null; }
function spawnAllowed(species, w = currentWeather()) {
  if (WEATHER_POLICY.restricted.includes(species)) return false;      // spesialutviklinger: aldri vilt
  const r = spawnRule(species);
  if (!r) return true;
  return (!r.weather.length || r.weather.includes(w.kind)) && (!r.period || r.period === w.period);
}
// Alle mulige rader for en møtetabell (art-ID), før filtrering. Tillegg legges bare til hvis arten ikke finnes der fra før.
function encounterRowsRaw(table) {
  const rows = (ENCOUNTERS[table] || []).map(e => ({ species: ID[e[0]] ?? e[0], min: e[1], max: e[2], weight: e[3] })).filter(r => SPECIES[r.species]);
  for (const a of ENCOUNTER_ADDITIONS) if (a.table === table && !rows.some(r => r.species === a.species)) rows.push({ species: a.species, min: a.minLevel, max: a.maxLevel, weight: a.weight });
  return rows;
}
function encounterRows(table, w = currentWeather()) { return encounterRowsRaw(table).filter(r => r.weight > 0 && spawnAllowed(r.species, w)); }
