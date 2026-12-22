// Siving-Mon – V6-tillegget: holdegjenstander, lyd, skins/garderobe, shiny og skjulte prestasjoner.
// Data kommer fra js/data/v6.js (generert av tools/import_v6.py). Lastes etter rules.js og før battle.js.

// ---------- Holdegjenstander ----------
// Ett per monster (mon.heldItem). Ligger i save.held (egen beholdning, adskilt fra sekken).
// Effektene kobles inn i pakkens regler via RULES.HOOKS. Kampdeltakeren har c.heldItem.
const HELD = HELD_ITEMS;
// Skins tegnes i samme stil som resten av figurene (tools/make_chars.py)
for (const id of Object.keys(SKINS)) SKINS[id].sprite = `assets/chars/skin_${id}.png`;
const heldOf = c => (c && c.heldItem && HELD[c.heldItem] ? c.heldItem : null);
Object.assign(RULES.HOOKS, {
  // Etter STAB, type, crit, evne og tilfeldig faktor, før avrunding (avrundes én gang i damage()).
  damageFactor(att, def, m, mult) {
    let f = 1;
    const a = heldOf(att), d = heldOf(def);
    if (a === 'kok') f *= HELD.kok.value;
    // V7: vennskap gir 0–10 % ekstra på angrep med STAB (friendBoost settes i kampen, 0 i rangerte kamper)
    if (att.friendBoost && (att.types || []).includes(m.type)) f *= 1 + att.friendBoost;
    if (a === 'hjelpeark' && m.category === 'special') f *= HELD.hjelpeark.value;
    if (a === 'eksamenssett' && m.type === 'VANLIG') f *= HELD.eksamenssett.value;
    if (a === 'skiftenokkel' && m.type === 'STAL') f *= HELD.skiftenokkel.value;
    if (d === 'vernesko' && m.category === 'physical') f *= HELD.vernesko.value;
    if (d === 'redningsvest' && m.type === 'HAV' && mult > 1) f *= HELD.redningsvest.value;
    return f;
  },
  defenseFactor(def, m) {
    const d = heldOf(def);
    return (d === 'blaadress' && m.category === 'physical') || (d === 'labfrakk' && m.category === 'special') ? 1.1 : 1;
  },
  // Forbruksgjenstander utløses her (ikke ved valg av angrep). Returnerer skaden som faktisk trekkes.
  directHit(att, def, m, r) {
    let amount = r.amount;
    if (!amount) return 0;
    const d = heldOf(def);
    if (d === 'redningsvest' && m.type === 'HAV' && r.mult > 1) { def.heldItem = null; def.itemUsed = 'redningsvest'; }
    if (d === 'studentflaks' && def.hp === def.base.hp && amount >= def.hp) { def.heldItem = null; def.itemUsed = 'studentflaks'; amount = def.hp - 1; }
    return amount;
  },
  accuracy: (att, m) => (heldOf(att) === 'kalkulator' ? Math.min(100, m.acc * HELD.kalkulator.value) : m.acc),
  orderBonus: c => (heldOf(c) === 'kok' ? 1 : 0),           // KOK går først innen samme prioritet
  speedFactor: c => (heldOf(c) === 'energidrikk' ? HELD.energidrikk.value : 1),
  blocksConfusion: c => heldOf(c) === 'vernebriller',
  endTurn(c) {
    if (heldOf(c) !== 'kaffetermos' || c.hp >= c.base.hp) return 0;
    const h = Math.min(c.base.hp - c.hp, Math.max(1, Math.floor(c.base.hp * HELD.kaffetermos.value)));
    c.hp += h; return h;
  },
});
const heldName = id => (HELD[id] ? HELD[id].name : '');
const heldIcon = (id, size = 20) => (HELD[id] ? `<img class="ico" src="${HELD[id].icon}" width="${size}" height="${size}" alt="">` : '');
function giveHeld(id, n = 1) { const h = game.save.held; h[id] = (h[id] || 0) + n; }

// Velg holdegjenstand for et monster (eller ta den av). Brukes fra laget.
async function equipHeldPanel(mon) {
  return UI.panel(`Holdegjenstand – ${monName(mon)}`, (body, close) => {
    const s = game.save;
    const owned = Object.entries(s.held).filter(([, n]) => n > 0);
    body.innerHTML = `<p class="muted">Ett per monster. Forbruksgjenstander forsvinner når de utløses.</p>
      ${mon.heldItem ? `<div class="item"><div>${heldIcon(mon.heldItem, 28)} <b>${esc(heldName(mon.heldItem))}</b> (holdes nå)<br><small class="muted">${esc(HELD[mon.heldItem]?.description || '')}</small></div><button data-off>Ta av</button></div>` : ''}
      <h3>I beholdningen</h3>` + (owned.length ? owned.map(([id, n]) => `<div class="item"><div>${heldIcon(id, 28)} <b>${esc(heldName(id))}</b> × ${n}<br><small class="muted">${esc(HELD[id].description)}</small></div><button data-on="${id}">Gi</button></div>`).join('')
      : '<p class="muted">Du har ingen holdegjenstander. Sit-kioskene selger dem.</p>');
    body.querySelector('[data-off]')?.addEventListener('click', () => { giveHeld(mon.heldItem); mon.heldItem = null; game.autosave(); Sound.sfx('cancel'); close(true); });
    body.querySelectorAll('[data-on]').forEach(b => b.onclick = () => {
      if (mon.heldItem) giveHeld(mon.heldItem);
      s.held[b.dataset.on]--; mon.heldItem = b.dataset.on; game.autosave(); Sound.sfx('confirm'); close(true);
    });
  });
}

// ---------- Lyd og innstillinger ----------
// Innstillinger: lagres i nettleseren og i lagringsfila (følger kontoen mellom enheter).
const SETTINGS_KEY = 'sivingmon-settings';
const Settings = {
  cfg: (() => {
    const base = { music: 0.35, sfx: 0.6, muted: false, text: 'normal', autoRun: false, battleSpeed: 1, questHints: 'normal', speciesNames: 'ny', xpShare: true, voice: true, amb: 0.5, live: true };
    try { return { ...base, ...JSON.parse(localStorage.getItem('sivingmon-audio') || '{}'), ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; } catch (e) { return base; }
  })(),
  set(k, v) {
    this.cfg[k] = v;
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.cfg)); } catch (e) { /* privat modus */ }
    if (game.save) { game.save.settings = { ...this.cfg }; game.autosave(); }
    Sound.apply();
  },
  // Når en lagring lastes: innstillingene derfra vinner (de ble sist endret der)
  adopt(save) {
    if (save && save.settings && typeof save.settings === 'object') {
      for (const k of Object.keys(this.cfg)) if (k in save.settings && typeof save.settings[k] === typeof this.cfg[k]) this.cfg[k] = save.settings[k];
      try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.cfg)); } catch (e) { /* */ }
    } else if (save) save.settings = { ...this.cfg };
    Sound.apply();
  },
};

// Musikk: eget spor per by, rutetema, kamptype og noen steder (tools/make_music.py). Mellom spor toner det ene ut mens
// det neste tones inn. Effekter og monsterlyder fra V6. Starter først etter et klikk/tastetrykk (nettleserkrav).
const MUSIC = ['tittel', 'mannhullet', 'hc', 'smorekoppen', 'omega', 'berg', 'aarhonen', 'nabla', 'abakus', 'samfundet', 'stolavs', 'moholt', 'bakklandet',
  'dragvoll', 'liga', 'sluppen', 'rute_park', 'rute_kyst', 'rute_fjell', 'rute_lov', 'rute_myr', 'rute_industri', 'kamp_vill', 'kamp_trener', 'kamp_sjef', 'kamp_pvp', 'rapido'];
const REGION_MUSIC = {
  mannhullet: 'mannhullet', tyholt: 'mannhullet', solsiden: 'bakklandet', laven: 'mannhullet', munkholmen: 'mannhullet', hc: 'hc', smorekoppen: 'smorekoppen',
  omega: 'omega', berg: 'berg', aarhonen: 'aarhonen', nabla: 'nabla', abakus: 'abakus', janus: 'bakklandet', bakklandet: 'bakklandet', bakklandet_skjult: 'bakklandet',
  dragvoll: 'dragvoll', stripa: 'liga', samfundet: 'samfundet', sluppen: 'sluppen', liga: 'liga', glos: 'liga', nidaros: 'stolavs', stolavs: 'stolavs', moholt: 'moholt',
};
const musicSrc = key => (MUSIC.includes(key) ? `assets/music/${key}.mp3` : AUDIO.music[key]);
const Sound = {
  get cfg() { return Settings.cfg; },
  unlocked: false, track: null, el: null, wanted: null,
  save() { Settings.set('music', this.cfg.music); },
  apply() {
    if (!this.el) return;
    if (!this.fading) this.el.volume = this.cfg.music;
    if (this.cfg.muted || document.hidden) this.el.pause(); else if (this.unlocked) this.el.play().catch(() => {});
  },
  music(key) {
    this.wanted = key;
    const src = musicSrc(key);
    if (!this.unlocked || !src || this.track === key) return;
    const old = this.el, el = Object.assign(new Audio(src), { loop: true, volume: 0 });
    this.track = key; this.el = el;
    if (!this.cfg.muted && !document.hidden) el.play().catch(() => {});
    // Kryssfade (0,9 s)
    const t0 = performance.now(), from = old ? old.volume : 0;
    this.fading = true;
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / 900);
      if (this.el === el) el.volume = this.cfg.music * k;
      if (old) old.volume = Math.max(0, from * (1 - k));
      if (k < 1) requestAnimationFrame(tick); else { if (old) old.pause(); if (this.el === el) this.fading = false; }
    };
    requestAnimationFrame(tick);
  },
  play(src, vol) { if (!this.unlocked || this.cfg.muted || !src || document.hidden) return; const a = new Audio(src); a.volume = vol; a.play().catch(() => {}); },
  sfx(key) { this.play(AUDIO.sfx[key], this.cfg.sfx); },
  cry(species) { this.play(AUDIO.cries[String(species)], this.cfg.sfx * 0.8); },
  area() {
    if (!game.save) return;
    const r = game.curRegion(), route = typeof ROUTES !== 'undefined' && ROUTES.find(x => x.id === r);
    this.music(route ? 'rute_' + route.theme : REGION_MUSIC[r] || REGION_MUSIC[curMap().region] || 'samfundet');
  },
  battle(opts) {
    const t = opts.trainer || '';
    this.music(opts.live || opts.pvp ? 'kamp_pvp' : opts.wild && !opts.legendary ? 'kamp_vill'
      : /^(gym|elite_|liga_|rektor|eksamen|dragvoll_boss|krypt_boss|munk_boss|postgame)/.test(t) || opts.legendary || opts.fiveMinutes ? 'kamp_sjef' : 'kamp_trener');
  },
};
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => {
  if (Sound.unlocked) return;
  Sound.unlocked = true;
  if (Sound.wanted) { const w = Sound.wanted; Sound.track = null; Sound.music(w); }
}, { passive: true }));
document.addEventListener('visibilitychange', () => Sound.apply());

function settingsPanel() {
  return UI.panel('Innstillinger', body => {
    const c = Settings.cfg;
    body.innerHTML = `<h3>Lyd</h3>
      <label class="check"><input type="checkbox" ${c.muted ? 'checked' : ''} data-b="muted"> Slå av all lyd</label>
      <label class="slider">Musikk <input type="range" min="0" max="1" step="0.05" value="${c.music}" data-n="music"></label>
      <label class="slider">Effekter og monsterlyder <input type="range" min="0" max="1" step="0.05" value="${c.sfx}" data-n="sfx"></label>
      <label class="slider">Omgivelser (vind, regn, fugler) <input type="range" min="0" max="1" step="0.05" value="${c.amb ?? 0.5}" data-n="amb"></label>
      <label class="check"><input type="checkbox" ${c.voice !== false ? 'checked' : ''} data-b="voice"> Snakkelyd når folk snakker</label>
      <h3>Spill</h3>
      <div class="row seg">Tekstfart: ${['sakte', 'normal', 'rask', 'straks'].map(v => `<button data-text="${v}" class="${c.text === v ? 'sel' : ''}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</div>
      <label class="check"><input type="checkbox" ${c.autoRun ? 'checked' : ''} data-b="autoRun"> Løp alltid (hold Shift/B for å gå)</label>
      <label class="check"><input type="checkbox" ${c.live !== false ? 'checked' : ''} data-b="live"> Vis meg på kartet for andre spillere</label>
      <div class="row seg">Kampfart: ${[1, 2, 3].map(v => `<button data-speed="${v}" class="${(c.battleSpeed || 1) === v ? 'sel' : ''}">×${v}</button>`).join('')}</div>
      <div class="row seg">Artsnavn: <button data-names="ny" class="${(c.speciesNames || 'ny') === 'ny' ? 'sel' : ''}">Nye</button><button data-names="klassisk" class="${c.speciesNames === 'klassisk' ? 'sel' : ''}">Klassiske</button></div>
      <p class="muted small" data-names-msg></p>
      <label class="check"><input type="checkbox" ${c.xpShare !== false ? 'checked' : ''} data-b="xpShare"> XP-deling: resten av laget får halv XP (etter første medalje)</label>
      <p class="muted small">Innstillingene huskes i denne nettleseren${Api.token ? ' og på kontoen din' : ''}.</p>
      <h3>Sikkerhetskopier</h3>
      ${backupsHtml()}
      ${Api.token ? `<h3>Konto</h3>
      <form class="acct" data-pw><input type="password" name="old" placeholder="Nåværende passord" autocomplete="current-password" required>
        <input type="password" name="new" placeholder="Nytt passord (minst 8 tegn)" autocomplete="new-password" minlength="8" required>
        <div class="row"><button type="submit">Bytt passord</button><button type="button" data-logout-all>Logg ut alle enheter</button></div>
        <p class="muted small" data-acct-msg></p></form>` : ''}`;
    bindBackups(body);
    const pw = body.querySelector('[data-pw]'), msg = body.querySelector('[data-acct-msg]');
    if (pw) {
      pw.onsubmit = async e => {
        e.preventDefault();
        try { await Api.call('password', { old: pw.old.value, new: pw.new.value }); msg.textContent = 'Passordet er byttet, og andre enheter er logget ut.'; pw.reset(); }
        catch (err) { msg.textContent = err.message; }
      };
      body.querySelector('[data-logout-all]').onclick = async () => {
        if (!confirm('Logge ut alle enheter, også denne? Du må logge inn igjen her etterpå.')) return;
        // Alle økter, også denne, tilbakekalles; du logger inn igjen her med passordet
        try { await Api.call('logout', { all: 1 }); msg.textContent = 'Alle enheter er logget ut. Logg inn igjen her.'; logout(); }
        catch (err) { msg.textContent = err.message; }
      };
    }
    body.querySelectorAll('[data-n]').forEach(i => i.oninput = () => { Settings.set(i.dataset.n, +i.value); if (i.dataset.n === 'sfx') Sound.sfx('menu'); });
    body.querySelectorAll('[data-b]').forEach(i => i.onchange = () => Settings.set(i.dataset.b, i.checked));
    body.querySelectorAll('[data-names]').forEach(b => b.onclick = () => { Settings.set('speciesNames', b.dataset.names); body.querySelectorAll('[data-names]').forEach(x => x.classList.toggle('sel', x === b)); body.querySelector('[data-names-msg]').textContent = 'Gjelder neste gang du laster spillet.'; });
    body.querySelectorAll('[data-speed]').forEach(b => b.onclick = () => { Settings.set('battleSpeed', +b.dataset.speed); body.querySelectorAll('[data-speed]').forEach(x => x.classList.toggle('sel', x === b)); });
    body.querySelectorAll('[data-text]').forEach(b => b.onclick = () => { Settings.set('text', b.dataset.text); body.querySelectorAll('[data-text]').forEach(x => x.classList.toggle('sel', x === b)); });
  });
}
const soundPanel = settingsPanel;
// Lagringer som ble tatt vare på ved en synkkonflikt. Kan lastes ned som fil eller tas i bruk igjen.
function backupsHtml() {
  const list = backupsList();
  if (!list.length) return '<p class="muted small">Ingen. Hvis lagringen blir endret to steder samtidig, tas begge versjonene vare på her.</p>';
  return list.map((b, i) => `<div class="backup-row"><span>${new Date(b.at).toLocaleString('nb-NO')} · ${esc((b.conflicts || []).length)} felt</span>
    <button data-bk="${i}" data-which="local">Last ned denne enheten</button><button data-bk="${i}" data-which="server">Last ned server</button>
    <button data-bkuse="${i}">Bruk denne enhetens versjon</button></div>`).join('');
}
function bindBackups(body) {
  body.querySelectorAll('[data-bk]').forEach(b => b.onclick = () => {
    const bk = backupsList()[+b.dataset.bk]; if (!bk) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(bk[b.dataset.which], null, 1)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `siving-mon-${b.dataset.which}-${new Date(bk.at).toISOString().slice(0, 19).replace(/:/g, '-')}.json` });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
  body.querySelectorAll('[data-bkuse]').forEach(b => b.onclick = async () => {
    const bk = backupsList()[+b.dataset.bkuse]; if (!bk || !bk.local) return;
    if (!confirm('Ta i bruk denne enhetens versjon fra sikkerhetskopien? Den slås sammen med serveren slik at byttede monstre ikke dukker opp igjen.')) return;
    backupPush('før gjenoppretting', { local: game.save, server: game.base, conflicts: [] });
    game.save = game.normalize(clone(bk.local)); game.dirty = true; game.saveLocal(); syncWorldState();
    if (Api.token) await game.syncServer().catch(e => toast(e.message));
    toast('Sikkerhetskopien er tatt i bruk.');
  });
}

// ---------- Shiny og skjult evne ----------
const SHINY_RATE = 1 / 4096, HIDDEN_ABILITY_RATE = 0.02;
const shinySrc = (species, back) => `assets/v6/shiny/${back ? 'back' : 'front'}/${species}.png`;
// Nye ville monstre: shiny og skjult evne trekkes én gang og følger monsteret videre (også ved bytte og utvikling).
function rollIndividual(mon) {
  if (Math.random() < SHINY_RATE) mon.shiny = true;
  if (HIDDEN_ABILITIES[mon.species] && Math.random() < HIDDEN_ABILITY_RATE) mon.hiddenAbility = true;
  return mon;
}
const abilityOf = mon => (mon.hiddenAbility && HIDDEN_ABILITIES[mon.species]) || SPECIES[mon.species].ability;

// ---------- Skjulte prestasjoner ----------
// Ingen navn eller krav vises før de er låst opp; menyen viser bare antallet. unlock() er idempotent.
async function unlockAchievement(id) {
  const s = game.save, a = ACHIEVEMENTS[id];
  if (!a || s.achievements[id]) return false;
  s.achievements[id] = { at: new Date().toISOString() };
  if (a.rewardSkin && !s.unlockedSkins.includes(a.rewardSkin)) s.unlockedSkins.push(a.rewardSkin);
  Sound.sfx('achievement');
  toast(`🏆 Prestasjon: ${a.name}`, 'gold');
  game.autosave();
  return true;
}
// Sjekker tilstandsbaserte prestasjoner (kalles etter kamp, fangst og lagring).
function checkAchievements() {
  const s = game.save;
  if (!s) return;
  const caught = new Set(s.dex.caught), all = Object.values(SPECIES);
  if (s.flags.barsling_complete) unlockAchievement('barsling');
  if (all.filter(sp => sp.types.includes('HAV')).every(sp => caught.has(sp.id))) unlockAchievement('hav');
  if (all.every(sp => caught.has(sp.id))) unlockAchievement('dex');
  if (s.playtime >= 100 * 3600000) unlockAchievement('hundred_hours');
  if ((s.stats.sluppenLosses || 0) >= 10) unlockAchievement('strykk');
  if ((s.stats.protestBeaten || []).length >= 25) unlockAchievement('protest');
  if (s.beaten.includes('rektor')) unlockAchievement('rektor');
}
// Kalles fra runBattle når en (ikke-PvP) kamp er ferdig.
function achievementsAfterBattle(opts, result, info) {
  const s = game.save;
  if (result === 'lose' && /^(sluppen|eksamen)/.test(opts.trainer || '')) s.stats.sluppenLosses = (s.stats.sluppenLosses || 0) + 1;
  if (result !== 'win') return checkAchievements();
  const left = alive(s.party);
  if (left.length === 1 && left[0].hp === 1) unlockAchievement('one_hp');
  if (info.kokWin) unlockAchievement('kok');
  if (opts.trainer === 'eksamen' && info.faints === 0) unlockAchievement('sluppen');
  if (opts.trainer && /^drag/.test(opts.trainer)) {
    const p = s.stats.protestBeaten ||= [];
    if (!p.includes(opts.trainer)) p.push(opts.trainer);
  }
  checkAchievements();
}
function achievementsPanel() {
  const s = game.save, got = Object.keys(s.achievements).filter(k => ACHIEVEMENTS[k]);
  const total = Object.keys(ACHIEVEMENTS).length;
  return UI.panel('Prestasjoner', body => {
    body.innerHTML = `<div class="progress"><i style="width:${got.length / total * 100}%"></i></div>
      <p class="lead"><b>${got.length} av ${total}</b> skjulte prestasjoner er låst opp.</p>
      <p class="muted small">Resten er hemmelige. Ingen hint – du finner dem ved å spille.</p>` +
      (got.length ? '<div class="ach-grid">' + got.map(k => `<div class="ach"><div class="ach-ico">🏆</div><div><b>${esc(ACHIEVEMENTS[k].name)}</b><br><small class="muted">${esc(ACHIEVEMENTS[k].description)}</small>
        <br><small class="muted">${new Date(s.achievements[k].at).toLocaleDateString('no')}</small></div></div>`).join('') + '</div>' : '');
  });
}

// ---------- Skins og garderobe ----------
const SKIN_QUEST_FLAG = { barsling: 'barsling_complete', dragvoll: 'dragvoll_cleared', samfundet: 'samf_cup_won' };
const SKIN_BADGE = { nabla: 'gym7', abakus: 'gym8' };
const SKIN_PRICE = 1500;
function skinUnlocked(id) {
  const s = game.save, sk = SKINS[id];
  if (!sk) return false;
  if (s.unlockedSkins.includes(id)) return true;
  const [kind, arg] = sk.unlock.split(':');
  if (kind === 'start' || kind === 'wardrobe') return true;
  if (kind === 'badge') return s.medals.includes(SKIN_BADGE[arg] || arg);
  if (kind === 'quest') return !!(SKIN_QUEST_FLAG[arg] && s.flags[SKIN_QUEST_FLAG[arg]]);
  return false; // achievement:* og shop låses opp ved å legges i unlockedSkins
}
function skinHint(sk) {
  const [kind, arg] = sk.unlock.split(':');
  if (kind === 'badge') { const g = SKIN_BADGE[arg] || arg; return TRAINERS[g] ? `Fås med ${TRAINERS[g].medal}` : 'Fås med en medalje'; }
  if (kind === 'shop') return `Kan kjøpes her for ${SKIN_PRICE} kr`;
  if (kind === 'quest') return SKIN_QUEST_FLAG[arg] ? 'Fås gjennom et oppdrag' : 'Kommer i et senere område';
  return null; // prestasjonsbelønninger er hemmelige
}
// Tegner én ramme av en skin (24×32, 3 kolonner × 4 retninger) i et lite lerret.
function paintSkins(root) {
  root.querySelectorAll('canvas[data-skin]').forEach(c => {
    const sk = SKINS[c.dataset.skin]; if (!sk) return;
    const img = drawMon.cache[sk.sprite] ||= Object.assign(new Image(), { src: sk.sprite });
    const draw = () => { const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, 24, 32, 0, 0, c.width, c.height); };
    if (img.complete && img.naturalWidth) draw(); else img.addEventListener('load', draw, { once: true });
  });
}
function wardrobePanel() {
  return UI.panel('Garderobe', body => {
    const render = () => {
      const s = game.save;
      const list = Object.values(SKINS).filter(sk => skinUnlocked(sk.id) || skinHint(sk));
      body.innerHTML = '<p class="muted">Klær er kosmetiske, og andre spillere ser hva du har på deg i lobbyen.</p><div class="skins">' + list.map(sk => {
        const open = skinUnlocked(sk.id), on = s.skinId === sk.id;
        return `<button class="skin ${on ? 'on' : ''}" data-skin-id="${sk.id}" ${!open && sk.unlock !== 'shop' ? 'disabled' : ''}>
          <canvas width="48" height="64" data-skin="${sk.id}" class="${open ? '' : 'locked'}"></canvas>
          <b>${esc(sk.name)}</b><small>${on ? 'På deg nå' : open ? 'Velg' : esc(skinHint(sk))}</small></button>`;
      }).join('') + '</div>';
      paintSkins(body);
      body.querySelectorAll('[data-skin-id]').forEach(b => b.onclick = async () => {
        const id = b.dataset.skinId;
        if (!skinUnlocked(id)) {
          if (SKINS[id].unlock !== 'shop') return;
          if (s.money < SKIN_PRICE) return toast(`Du trenger ${SKIN_PRICE} kr.`);
          if (!confirm(`Kjøpe ${SKINS[id].name} for ${SKIN_PRICE} kr?`)) return;
          s.money -= SKIN_PRICE; s.unlockedSkins.push(id);
        }
        if (s.skinId !== id) resetTisk();
        s.skinId = id; Sound.sfx('confirm'); game.autosave(); render();
      });
    };
    render();
  });
}

// ---------- TISK ----------
// En hel runde rundt Tyholttårnet (oververdenen) uten klær, med eller mot klokka, bare med vanlige steg.
// Ringen er feltene rett utenfor bygningen. Klesskifte, kartbytte eller et steg utenfor ringen nullstiller.
function tiskRing() {
  if (tiskRing.cache) return tiskRing.cache;
  const m = getMap('trondheim'), b = m.labels.find(l => /Tyholttårnet/.test(l.text || ''));
  if (!b) return (tiskRing.cache = []);
  let h = 0; while (['B', ':'].includes(tileAt(m, b.x, b.y + h))) h++;
  const x0 = b.x - 1, y0 = b.y - 1, x1 = b.x + b.w, y1 = b.y + h, ring = [];
  for (let x = x0; x <= x1; x++) ring.push([x, y0]);
  for (let y = y0 + 1; y <= y1; y++) ring.push([x1, y]);
  for (let x = x1 - 1; x >= x0; x--) ring.push([x, y1]);
  for (let y = y1 - 1; y > y0; y--) ring.push([x0, y]);
  return (tiskRing.cache = ring);
}
function resetTisk() { if (game.save) delete game.save.tiskProgress; }
function tiskStep(from, to) {
  const s = game.save, ring = tiskRing(), n = ring.length;
  const at = p => ring.findIndex(q => q[0] === p[0] && q[1] === p[1]);
  const i = at(to), j = at(from);
  if (s.map !== 'trondheim' || s.skinId !== 'tisk' || i < 0 || j < 0 || n < 4) return resetTisk();
  const dir = (i - j + n) % n === 1 ? 1 : (j - i + n) % n === 1 ? -1 : 0;
  if (!dir) return resetTisk();
  let p = s.tiskProgress;
  if (!p || p.last !== j || p.dir !== dir) p = { last: j, dir, count: 0, start: j, follower: (typeof followerMon === 'function' && followerMon()?.uid) || null };
  p.last = i; p.count++; s.tiskProgress = p;
  if (p.count === n && i === p.start) {
    resetTisk();
    // V8 B1: Luris (og andre med tisk_lap-regel) som var følgesvenn hele runden, kan utvikle seg. Uavhengig av prestasjonen.
    const fm = typeof followerMon === 'function' ? followerMon() : null;
    if (fm && typeof markEvolution === 'function' && markEvolution(fm, 'tisk_lap', evoContext({ validLap: true, skin: s.skinId, followerUid: p.follower, sameFollower: fm.uid === p.follower }))) {
      setTimeout(() => withBusy(() => offerEvolution(fm, t => UI.say(t))), 600);
    }
    unlockAchievement('tisk').then(ok => {
      if (!ok) return;
      // Første runde: medlemskap og ventende gratulasjonsscene lagres sammen med prestasjonen (v8Tick spiller den når spillet er ledig)
      s.flags.v8_tisk_member = true; s.flags.v8_tisk_scene = 'pending'; game.autosave();
      withBusy(() => UI.say('Du har nå fullført den eneste runden på Tyholt som ikke gir studiepoeng.'));
    });
  }
}
