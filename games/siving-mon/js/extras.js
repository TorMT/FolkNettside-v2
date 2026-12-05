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

// ---------- Lyd ----------
// Musikk per område, kampmusikk, lydeffekter og monsterlyder. Starter først etter et klikk/tastetrykk (nettleserkrav),
// pauser når fanen er skjult. Volum lagres i nettleseren.
const REGION_MUSIC = {
  mannhullet: 'mannhullet', tyholt: 'mannhullet', solsiden: 'mannhullet', munkholmen: 'mannhullet', hc: 'hc', smorekoppen: 'smorekoppen',
  omega: 'omega', berg: 'berg', aarhonen: 'aarhonen', nabla: 'nabla', abakus: 'abakus', janus: 'janus', bakklandet: 'janus',
  dragvoll: 'dragvoll', stripa: 'stripa', samfundet: 'samfundet', sluppen: 'sluppen', liga: 'boss', gloshaugen: 'nabla',
};
const Sound = {
  cfg: (() => { try { return { music: 0.35, sfx: 0.6, muted: false, ...JSON.parse(localStorage.getItem('sivingmon-audio') || '{}') }; } catch (e) { return { music: 0.35, sfx: 0.6, muted: false }; } })(),
  unlocked: false, track: null, el: null, wanted: null,
  save() { try { localStorage.setItem('sivingmon-audio', JSON.stringify(this.cfg)); } catch (e) { /* privat modus */ } this.apply(); },
  apply() { if (this.el) { this.el.volume = this.cfg.music; if (this.cfg.muted || document.hidden) this.el.pause(); else if (this.unlocked) this.el.play().catch(() => {}); } },
  music(key) {
    this.wanted = key;
    if (!this.unlocked || !AUDIO.music[key] || this.track === key) return;
    if (this.el) this.el.pause();
    this.track = key;
    this.el = Object.assign(new Audio(AUDIO.music[key]), { loop: true, volume: this.cfg.music });
    if (!this.cfg.muted && !document.hidden) this.el.play().catch(() => {});
  },
  play(src, vol) { if (!this.unlocked || this.cfg.muted || !src || document.hidden) return; const a = new Audio(src); a.volume = vol; a.play().catch(() => {}); },
  sfx(key) { this.play(AUDIO.sfx[key], this.cfg.sfx); },
  cry(species) { this.play(AUDIO.cries[String(species)], this.cfg.sfx * 0.8); },
  area() { if (game.save) this.music(REGION_MUSIC[game.curRegion()] || REGION_MUSIC[curMap().region] || 'samfundet'); },
};
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => {
  if (Sound.unlocked) return;
  Sound.unlocked = true;
  if (Sound.wanted) { const w = Sound.wanted; Sound.track = null; Sound.music(w); }
}, { passive: true }));
document.addEventListener('visibilitychange', () => Sound.apply());

function soundPanel() {
  return UI.panel('Lyd', body => {
    const c = Sound.cfg;
    body.innerHTML = `<label class="slider">Musikk <input type="range" min="0" max="1" step="0.05" value="${c.music}" data-k="music"></label>
      <label class="slider">Effekter og monsterlyder <input type="range" min="0" max="1" step="0.05" value="${c.sfx}" data-k="sfx"></label>
      <label class="check"><input type="checkbox" ${c.muted ? 'checked' : ''} data-mute> Slå av all lyd</label>
      <p class="muted small">Musikken og lydene er korte, syntetiske loops fra V6-tillegget.</p>`;
    body.querySelectorAll('[data-k]').forEach(i => i.oninput = () => { c[i.dataset.k] = +i.value; Sound.save(); if (i.dataset.k === 'sfx') Sound.sfx('menu'); });
    body.querySelector('[data-mute]').onchange = e => { c.muted = e.target.checked; Sound.save(); };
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
  if (!p || p.last !== j || p.dir !== dir) p = { last: j, dir, count: 0, start: j };
  p.last = i; p.count++; s.tiskProgress = p;
  if (p.count === n && i === p.start) {
    resetTisk();
    unlockAchievement('tisk').then(ok => { if (ok) withBusy(() => UI.say('Du har nå fullført den eneste runden på Tyholt som ikke gir studiepoeng.')); });
  }
}
