// Siving-Mon – V8 C4: mat, kontakt og småfunn for vennskap.
// Favorittmat gir +5 (maks 2 per monster per dag), annen mat +1 (maks 5 per dag). Maten koster penger i kiosken,
// så det er ingen gratis farming. Favorittmaten avsløres først når monsteret har fått den.
// Kontakt (snakk med følgeren) gir +1 én gang per dag. Ved høyt vennskap (Bestevenn, 200+) kan følgeren
// finne en liten vanlig gjenstand, maks én per dag (aldri unike gjenstander).
// Lastes etter companions.js og game.js.

const FOOD = {
  fiskekaker:  { name: 'Fiskekaker',   price: 90, info: 'Hjemmelagde fiskekaker. Mat for monstre: +1 vennskap, +5 hvis det er favoritten.' },
  vaffel:      { name: 'Vaffel',       price: 80, info: 'Fersk vaffel fra kontoret. Mat for monstre: +1 vennskap, +5 hvis det er favoritten.' },
  kanelbolle:  { name: 'Kanelbolle',   price: 90, info: 'Kanelbolle fra kantina. Mat for monstre: +1 vennskap, +5 hvis det er favoritten.' },
  brus:        { name: 'Sur brus',     price: 70, info: 'Sur brus fra automaten. Mat for monstre: +1 vennskap, +5 hvis det er favoritten.' },
  knekkebrod:  { name: 'Knekkebrød',   price: 70, info: 'Knekkebrød med brunost. Mat for monstre: +1 vennskap, +5 hvis det er favoritten.' },
};
// Favoritt etter hovedtype (første type). Faste regler, så favoritten er lik for alle eksemplarer av en art.
const FOOD_BY_TYPE = { HAV: 'fiskekaker', IS: 'fiskekaker', VANLIG: 'vaffel', KAPITAL: 'vaffel', PSYKISK: 'vaffel',
  TRE: 'kanelbolle', MORK: 'kanelbolle', KJEMI: 'brus', STROM: 'brus', DATA: 'brus', BERG: 'knekkebrod', STAL: 'knekkebrod' };
const FOOD_CAP = { favorite: 2, other: 5 };
const FIND_POOL = ['kaffe', 'kaffe', 'monkapsel', 'espresso', 'statuskur'];
const FIND_MIN = 200, FIND_STEPS = 300;

for (const [k, f] of Object.entries(FOOD)) ITEMS[k] = { name: f.name, kind: 'food', price: f.price, unlock: 0, info: f.info };

function favoriteFood(species) { const sp = SPECIES[species]; return sp ? FOOD_BY_TYPE[sp.types[0]] || 'vaffel' : 'vaffel'; }
function knownFavorite(species) { const k = (game.save.foodKnown || {})[species]; return k && FOOD[k] ? FOOD[k].name : null; }

// Gi mat fra sekken. Returnerer gevinsten (0 hvis dagsgrensen er nådd: da brukes ikke maten).
async function feedMon(key) {
  const s = game.save, food = FOOD[key]; if (!food) return 0;
  const m = await pickTarget(`Hvem skal få ${food.name}?`, x => x.hp > 0);
  if (!m) return toast('Ingen på laget kan spise nå.'), 0;
  initFriend(m);
  const fav = favoriteFood(m.species) === key, l = friendLedger(m);
  const field = fav ? 'favFood' : 'food', cap = fav ? FOOD_CAP.favorite : FOOD_CAP.other;
  if ((l[field] || 0) >= cap) return toast(`${monName(m)} er mett for i dag.`), 0;
  l[field] = (l[field] || 0) + 1;
  s.bag[key]--;
  const gain = addFriend(m, fav ? FR.gains.favoriteFood : FR.gains.otherFood);
  if (fav) {
    s.foodKnown = s.foodKnown || {};
    const first = !s.foodKnown[m.species]; s.foodKnown[m.species] = key;
    const pref = FR.preferences[m.species];
    Sound.cry(m.species);
    toast(`${monName(m)} elsker ${food.name.toLowerCase()}! ${pref?.reaction || ''} ♥ +${gain}${first ? ' · Favorittmat oppdaget' : ''}`, 'accent');
  } else toast(`${monName(m)} spiser ${food.name.toLowerCase()}. ♥ +${gain}`);
  game.autosave();
  return gain;
}

// Kontakt: snakk med følgeren gir +1 én gang per dag, i tillegg til den vanlige reaksjonen.
const _talkToFollowerC4 = talkToFollower;
talkToFollower = async function () {
  const mon = followerMon();
  if (mon) { const l = friendLedger(mon); if (!l.touch) { l.touch = 1; addFriend(mon, 1); } }
  await _talkToFollowerC4();
  const fav = mon && knownFavorite(mon.species);
  if (fav) toast(`Favorittmat: ${fav}`);
};

// Småfunn: følgeren med vennskap 200+ kan finne en vanlig gjenstand etter en tur (maks én per dag).
const _followerStepC4 = followerStep;
followerStep = function (from, dir) {
  _followerStepC4(from, dir);
  const mon = followerMon(); if (!mon || (mon.friendship || 0) < FIND_MIN) return;
  const l = friendLedger(mon);
  if (l.found || (l.steps || 0) < FIND_STEPS || Math.random() > 0.02) return;
  l.found = 1;
  const item = FIND_POOL[Math.floor(Math.random() * FIND_POOL.length)];
  game.save.bag[item] = (game.save.bag[item] || 0) + 1;
  toast(`${monName(mon)} fant noe på bakken: ${ITEMS[item].name}!`, 'accent');
  game.autosave();
};
