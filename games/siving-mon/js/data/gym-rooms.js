// Håndlagde prøverom (V18): ett rom per gym med én tydelig gimmick, trenere underveis og prøvelederen til slutt,
// i stedet for tre gåteblokker og en generert mesterhall. Rommene erstatter byggefunksjonen til kartet som
// gym-maps.js definerte (onEnter, after-kroker osv. beholdes). Gåtene er kontrollert med en BFS-løser
// (tools, ikke i repoet); antall glid i korteste løsning står i GYM_ROOMS[id].sol.
//
// Tegn: # vegg  . bassengkant (stopper glidet)  i is (glir til noe stopper deg)  o fortøyningspullert
//       T trener på øy  G vakt  B prøveleder  b tribune  D dør  S skilt
const GYM_ROOMS = {
  havbasseng: {
    title: 'Isbassenget', sol: 13,
    rows: [
      '#####################',
      '#bbbbbbb..B..bbbbbbb#',
      '#...................#',
      '#......G............#',
      '#########...#########',
      '#iiiioiiiiiiiiioiiii#',
      '#iioiiiiiiiiiiiiioii#',
      '#iiiiiiiiiiiiiiiiiii#',
      '#iiiiiiiiiiiiiiiiiii#',
      '#iiT.iiiiiiiiiii.Tii#',
      '#iiiioiiiiiiiiioiiii#',
      '#iiiiiiii.T.iiiiiiii#',
      '#iiioiiiioioiiiioiii#',
      '#iiiiiiiiiiiiiiiiiii#',
      '#iiiiiiiioioiiiiiiii#',
      '########....S########',
      '##########D##########',
    ],
    // trenere i rekkefølge de står i kartet (venstre øy, høyre øy, midtøya) og hvilken vei de ser
    trainers: [['right', 0], ['left', 1], ['down', 2]],
    sign: [
      'Isbassenget: Marinprofessoren har frosset bassenget. På isen glir du til noe stopper deg – en pullert, en øy eller bassengkanten.',
      'Prøvelederen venter bak åpningen i rekkverket øverst. Står du fast, går du ut på kanten nederst og prøver en annen vei.',
    ],
  },
};

(() => {
  for (const [id, R] of Object.entries(GYM_ROOMS)) {
    const def = MAP_DEFS[id]; if (!def) continue;
    const W = R.rows[0].length, H = R.rows.length;
    Object.assign(def, { w: W, h: H, room: true, build(m) {
      const floor = GYM_INFO[id].floor || 'f', T = [...R.trainers];
      m.ascii(0, 0, R.rows, {
        '#': (x, y) => { m.objects[x + ',' + y] = { x, y, type: 'uwall', uniq: 'wall' }; return '#'; },
        '.': (x, y) => { m.objects[x + ',' + y] = { x, y, type: 'ufloor', uniq: 'deck' }; return floor; },
        i: (x, y) => { m.objects[x + ',' + y] = { x, y, type: 'ice', theme: id, uniq: 'hice' }; return floor; },
        o: (x, y) => { m.thing(x, y, { talk: 'gu_pullert', uniq: 'bollard' }); return floor; },
        b: (x, y) => { m.thing(x, y, { talk: 'gu_tribune', uniq: 'bench' }); return floor; },
        T: (x, y) => { const [dir, k] = T.shift(); m.npc(x, y, { trainer: gymTrainerId(id, k), dir, sight: true, gymBlock: k, color: '#0e7490' }); return floor; },
        G: (x, y) => { m.npc(x, y, { trainer: gymTrainerId(id, 3), dir: 'right', sight: true, color: '#0369a1' }); return floor; },
        B: (x, y) => { m.npc(x, y, { trainer: GYM_INFO[id].gym, dir: 'down', sight: false, color: '#0ea5e9' }); return floor; },
        D: (x, y) => { m.warp(x, y, { to: OW, at: id }); m.anchor('entry', x, y - 1); return floor; },
        S: (x, y) => { m.sign(x, y, R.sign); return floor; },
      });
    } });
  }
})();

E.gu_pullert = G => G.say('En fortøyningspullert. Glir du mot den, stopper du rett foran.');
E.gu_tribune = G => G.say(['Tilskuerne heier: «Ikke glem bremsene!»', 'Noen på tribunen har med seg termos og pledd.', 'En student holder opp et skilt: «HAV ER BEST»'][Math.floor(Math.random() * 3)]);

// Gamle lagringer: står du i et prøverom som er bygget om, flyttes du til døra. Én gang per lagring.
function gymRoomsRelocate(save) {
  if (!save || (save.flags && save.flags.gym_rooms_v1)) return false;
  save.flags = save.flags || {}; save.flags.gym_rooms_v1 = true;
  if (!GYM_ROOMS[save.map]) return false;
  const a = getMap(save.map).anchors.entry; save.x = a.x; save.y = a.y; save.lvl = 0;
  return true;
}

// ---------- Tegning ----------
// 2,5D: hvert felt tegner sin egen dybde. Veggene har topp og front, bassenget ligger lavere enn kanten,
// øyene og kanten har en synlig kant ned mot isen, og pullerter og vegger kaster skygge på isen.
const rKind = (m, x, y) => { if (tileAt(m, x, y) === '#') return 'wall'; const o = m.objects[x + ',' + y]; return o?.uniq === 'hice' || o?.uniq === 'bollard' ? 'ice' : 'deck'; };
const ROOM_DRAW = {
  wall(ctx, m, o, px, py) {
    const below = rKind(m, o.x, o.y + 1), above = rKind(m, o.x, o.y - 1);
    if (below !== 'wall') {
      // topp (sett ovenfra) og front ned mot gulvet
      ctx.fillStyle = '#7d8fa3'; ctx.fillRect(px, py, 32, 12);
      ctx.fillStyle = '#a7b6c6'; ctx.fillRect(px, py, 32, 2);
      const g = ctx.createLinearGradient(0, py + 12, 0, py + 32); g.addColorStop(0, '#4b5d72'); g.addColorStop(1, '#2f3d4e');
      ctx.fillStyle = g; ctx.fillRect(px, py + 12, 32, 20);
      ctx.strokeStyle = 'rgba(15,23,42,.35)'; ctx.lineWidth = 1;
      for (const yy of [19, 26]) { ctx.beginPath(); ctx.moveTo(px, py + yy + .5); ctx.lineTo(px + 32, py + yy + .5); ctx.stroke(); }
      for (let k = (o.x % 2) * 8; k < 32; k += 16) { ctx.beginPath(); ctx.moveTo(px + k + .5, py + 12); ctx.lineTo(px + k + .5, py + 19); ctx.moveTo(px + k + 8.5, py + 19); ctx.lineTo(px + k + 8.5, py + 26); ctx.stroke(); }
      if (below === 'ice') { ctx.fillStyle = '#0e7490'; ctx.fillRect(px, py + 29, 32, 3); }   // vannlinje mot bassenget
    } else {
      ctx.fillStyle = '#6b7d91'; ctx.fillRect(px, py, 32, 32);
      const h = ((o.x * 2654435761) ^ (o.y * 40503)) >>> 0;   // rolig steinflate med noen få flekker
      ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(px + h % 24, py + (h >> 5) % 24, 6, 3);
      ctx.fillStyle = 'rgba(15,23,42,.08)'; ctx.fillRect(px + (h >> 9) % 24, py + (h >> 13) % 26, 5, 2);
      if (above !== 'wall') { ctx.fillStyle = '#a7b6c6'; ctx.fillRect(px, py, 32, 2); }
    }
    if (rKind(m, o.x - 1, o.y) !== 'wall') { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(px, py, 2, below === 'wall' ? 32 : 12); }
    if (rKind(m, o.x + 1, o.y) !== 'wall') { ctx.fillStyle = 'rgba(15,23,42,.35)'; ctx.fillRect(px + 30, py, 2, 32); }
    return true;
  },
  deck(ctx, m, o, px, py) {
    ctx.fillStyle = '#e8edf3'; ctx.fillRect(px, py, 32, 32);
    ctx.strokeStyle = '#cfd8e3'; ctx.lineWidth = 1;
    for (const k of [0, 16]) { ctx.beginPath(); ctx.moveTo(px + k + .5, py); ctx.lineTo(px + k + .5, py + 32); ctx.moveTo(px, py + k + .5); ctx.lineTo(px + 32, py + k + .5); ctx.stroke(); }
    const ice = (dx, dy) => rKind(m, o.x + dx, o.y + dy) === 'ice';
    if (ice(0, 1)) {   // kanten faller ned mot isen: forkant + skygge
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(px, py + 22, 32, 2);
      const g = ctx.createLinearGradient(0, py + 24, 0, py + 32); g.addColorStop(0, '#94a3b8'); g.addColorStop(1, '#5b6b7e');
      ctx.fillStyle = g; ctx.fillRect(px, py + 24, 32, 8);
    }
    if (ice(-1, 0)) { ctx.fillStyle = 'rgba(15,23,42,.12)'; ctx.fillRect(px, py, 3, 24); }
    if (ice(1, 0)) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(px + 30, py, 2, 24); }
    return true;
  },
  hice(ctx, m, o, px, py, now) {
    // Ett sammenhengende isdekke: fargen følger posisjonen i rommet, ikke ruta, så det blir ingen fuger
    const g = ctx.createLinearGradient(px - o.x * 32, py - o.y * 32, px - o.x * 32 + m.w * 32, py - o.y * 32 + m.h * 32);
    g.addColorStop(0, '#dff6fc'); g.addColorStop(.5, '#c3ecf8'); g.addColorStop(1, '#a6e1f3');
    ctx.fillStyle = g; ctx.fillRect(px, py, 32, 32);
    const h = ((o.x * 73856093) ^ (o.y * 19349663)) >>> 0;
    if (h % 5 === 0) { ctx.strokeStyle = 'rgba(8,145,178,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + 4 + h % 9, py + 27); ctx.lineTo(px + 13 + h % 7, py + 16); ctx.lineTo(px + 11 + h % 11, py + 6); ctx.stroke(); }
    if (h % 7 === 1) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(px + 6 + h % 13, py + 9 + h % 11, 8, 2); }
    if (o.y === 7 || o.y === 11) { for (let k = 0; k < 4; k++) { ctx.fillStyle = (o.x + k) % 2 ? '#ef4444' : '#f8fafc'; ctx.beginPath(); ctx.arc(px + 4 + k * 8, py + 16, 2.2, 0, 7); ctx.fill(); } }
    // skygge fra det som står høyere: vegg eller kant over, og fra venstre
    const up = rKind(m, o.x, o.y - 1), left = rKind(m, o.x - 1, o.y);
    if (up !== 'ice') { const s = ctx.createLinearGradient(0, py, 0, py + 12); s.addColorStop(0, 'rgba(8,47,73,.38)'); s.addColorStop(1, 'rgba(8,47,73,0)'); ctx.fillStyle = s; ctx.fillRect(px, py, 32, 12); }
    if (left !== 'ice') { const s = ctx.createLinearGradient(px, 0, px + 8, 0); s.addColorStop(0, 'rgba(8,47,73,.3)'); s.addColorStop(1, 'rgba(8,47,73,0)'); ctx.fillStyle = s; ctx.fillRect(px, py, 8, 32); }
    if (m.objects[(o.x - 1) + ',' + (o.y - 1)]?.uniq === 'bollard') { ctx.fillStyle = 'rgba(8,47,73,.12)'; ctx.beginPath(); ctx.ellipse(px + 4, py + 2, 8, 5, 0, 0, 7); ctx.fill(); }
    const k = ((now / 2600) + (h % 97) / 97) % 1;
    if (k < .08) { const a = 1 - k / .08; ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(px + 22, py + 8, 3, 3); ctx.fillRect(px + 23, py + 5, 1, 9); ctx.fillRect(px + 19, py + 9, 9, 1); }
    return true;
  },
  bollard(ctx, m, o, px, py, now) {
    ROOM_DRAW.hice(ctx, m, o, px, py, now);
    ctx.fillStyle = 'rgba(8,47,73,.28)'; ctx.beginPath(); ctx.ellipse(px + 20, py + 28, 11, 4, -.15, 0, 7); ctx.fill();   // slagskygge mot høyre
    const g = ctx.createLinearGradient(px + 9, 0, px + 23, 0); g.addColorStop(0, '#111827'); g.addColorStop(.35, '#4b5563'); g.addColorStop(1, '#0b1220');
    ctx.fillStyle = g; ctx.fillRect(px + 9, py + 9, 14, 18);
    ctx.beginPath(); ctx.ellipse(px + 16, py + 27, 7, 2.5, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#facc15'; ctx.fillRect(px + 9, py + 15, 14, 3); ctx.fillStyle = '#a16207'; ctx.fillRect(px + 19, py + 15, 4, 3);
    const t = ctx.createLinearGradient(px + 6, 0, px + 26, 0); t.addColorStop(0, '#374151'); t.addColorStop(.4, '#9ca3af'); t.addColorStop(1, '#1f2937');
    ctx.fillStyle = t; ctx.beginPath(); ctx.ellipse(px + 16, py + 9, 9, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(px + 12, py + 11, 2, 14);
    return true;
  },
  bench(ctx, m, o, px, py) {
    // tre trinn: bakerst mørkest, forkant med front mot gulvet
    const tiers = [['#1e3a8a', '#172554'], ['#2563eb', '#1e40af'], ['#3b82f6', '#1d4ed8']];
    tiers.forEach(([top, face], i) => { const y = py + i * 10; ctx.fillStyle = top; ctx.fillRect(px, y, 32, 6); ctx.fillStyle = face; ctx.fillRect(px, y + 6, 32, 4); });
    ctx.fillStyle = '#93c5fd'; ctx.fillRect(px, py + 20, 32, 1);
    const cols = ['#f59e0b', '#ef4444', '#10b981', '#a855f7', '#f472b6', '#22d3ee'];
    for (let k = 0; k < 2; k++) {
      const c = cols[(o.x * 3 + k * 5) % cols.length], x = px + 7 + k * 16, y = py + 4 + ((o.x + k) % 2) * 10;
      ctx.fillStyle = c; ctx.fillRect(x - 4, y + 3, 9, 7);
      ctx.fillStyle = '#fcd9b6'; ctx.beginPath(); ctx.arc(x, y + 1, 3.5, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(15,23,42,.25)'; ctx.fillRect(px, py + 30, 32, 2);
    return true;
  },
};
