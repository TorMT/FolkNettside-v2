// Siving-Mon – lange ruter mellom byene på hovedruta (V17).
// Den korte forbindelsen i bykartet erstattes av en port til et eget rutekart med gress, trenere, gjenstander,
// dammer med bruer og de samme feltbarrierene som før (vann, etsing, moment, induksjon, sprenging, motorsag,
// konstruksjon), så rekkefølgen i historien er uendret. Objekter som sto i den gamle korridoren (skilt, en trener,
// en bjelke i Tre-oppdraget) flyttes inn i rutekartet med samme ID og flagg. Kartene er laget av en generator med
// løser (ikke i repoet) som sjekker at ruta henger sammen og at hver barriere må forseres.
// Tegn: T trær · . sti · g gress · , høyt gress (møter) · w dam · = bru · @/% dører · t trener · i gjenstand
//       s skilt · r plass til flyttet objekt · b benk · ~ E O M R Y U feltbarrierer
const LONG_ROUTES = {
  r9:  { name: 'Rute 9 – Kjemistien', region: 'rute_9', a: 'hc', b: 'smorekoppen', lv: [18, 23], horiz: false,
         ow: { fill: [118, 69, 123, 80], a: [120, 69], b: [120, 80], aAt: [120, 68], bAt: [120, 81] },
         roles: ['Labløper', 'Prosesstudent', 'Turgåer med kolbe', 'Kjemistudent'], items: [['kaffe', 2], ['monkapsel', 3], ['espresso', 1]] },
  r12: { name: 'Rute 12 – Verkstedveien', region: 'rute_12', a: 'smorekoppen', b: 'omega', lv: [25, 30], horiz: false,
         ow: { fill: [122, 109, 127, 120], a: [124, 109], b: [124, 120], aAt: [124, 108], bAt: [124, 121] },
         roles: ['Sveiselærling', 'Truckfører', 'Maskinstudent', 'Verkstedmester på tur'], items: [['espresso', 1], ['prokapsel', 2], ['kaffe', 3]] },
  rob: { name: 'Rute 13 – Kabelgata', region: 'rute_13', a: 'berg', b: 'omega', lv: [32, 37], horiz: true,
         ow: { fill: [107, 128, 114, 131], a: [107, 129], b: [114, 129], aAt: [106, 129], bAt: [115, 129] },
         roles: ['Linjemontør', 'Elektrostudent', 'Kabelinspektør', 'Geolog på avveie'], items: [['prokapsel', 2], ['espresso', 2], ['statuskur', 1]] },
  r3:  { name: 'Rute 3 – Bergsløyfa', region: 'rute_3', a: 'aarhonen', b: 'berg', lv: [39, 44], horiz: true,
         ow: { fill: [67, 128, 78, 131], a: [67, 129], b: [78, 130], aAt: [66, 129], bAt: [79, 130] },
         roles: ['Steinhugger', 'Turleder', 'Bergstudent', 'Snekker på vei hjem'], items: [['prokapsel', 2], ['espresso', 2], ['kaffe', 3]] },
  r11: { name: 'Rute 11 – Skogsveien', region: 'rute_11', a: 'nabla', b: 'aarhonen', lv: [45, 50], horiz: false,
         ow: { fill: [46, 109, 51, 120], a: [48, 109], b: [48, 120], aAt: [48, 108], bAt: [48, 121] },
         roles: ['Skogsarbeider', 'Fysikkstudent', 'Orienteringsløper', 'Byggstudent'], items: [['prokapsel', 3], ['espresso', 2], ['statuskur', 1]] },
};
const LONG_ROUTE_ROWS = {"r9": ["TTTTTTT.@.TTTTTTT", "TTggggg...gggggTT", "TTggggg...sTgggTT", "TTggTgT...gggTgTT", "TTgggiT....gggTTT", "TTgggt.....ggggTT", "TTTggg...ggTggrTT", "TTgggg...gTggggTT", "TTgggg...TgTgggTT", "TTgggg....TgTTTTT", "TTgTggg...gggggTT", "TTggg,....TggggTT", "TTggg.===wwwgggTT", "TTggg.==wwwwgggTT", "TTgTT.....,giTTTT", "TTTgggg...TgTggTT", "TTggrgg....tgggTT", "TTgTgg,,...TggTTT", "Tggggggg.....gggT", "T~~~~~~~~~~~~~~~T", "T~~~~~~~~~~~~~~~T", "Tggggggg...gggggT", "TTgggTTg...ggTgTT", "TTggTT.....ggggTT", "TTgTg,...ggggTTTT", "TTgggg...TgggggTT", "TTgggg.....ggTgTT", "TTggggTg...gTggTT", "TTg,,,,,...ggggTT", "TTg,,,,,...ggggTT", "TTgggggt...ggggTT", "TTgggTgg...ggggTT", "TT,TT,gg...,,ggTT", "TT,,,,b,....,gTTT", "TTgg,,,,....gggTT", "TTgg,,,,...gggTTT", "TTTTT,,,...gggTTT", "Tggggggg...gggggT", "TEEEEEEEEEEEEEEET", "Tggggggggg....ggT", "TTgTggT,,,....gTT", "TTgggggwww=..ggTT", "TTggTggwww=..ggTT", "TTTggggwww=..ggTT", "TTgggggT,,...ggTT", "TTgggTgT.....TgTT", "TTgTggg....ggggTT", "TTggggT.....ggTTT", "TTggigTgg...gggTT", "TTggTgg,T...,ggTT", "TTgggggTt....TTTT", "TTTg,,,,,,...ggTT", "TTgg,,T,,,...gTTT", "TTgggggggg...TgTT", "TTgggggggg...ggTT", "TTggggs......ggTT", "TTggggg......ggTT", "TTTTTTT.%....TTTT"], "r12": ["TTTTTTT.@.TTTTTTT", "TTggggT...TggggTT", "TTTggTg...sggggTT", "TTTggTg.....ggTTT", "TTgggggg....TggTT", "TTggggbT...tgggTT", "TTgggggg...TgTgTT", "TTTggggg...ggggTT", "TTggggTT...ggggTT", "TTT,,,,,....gTgTT", "TTg,,,,,,....ggTT", "TTg,i,,,Tg....TTT", "TTgTT,T,,TT...gTT", "TTgggTggggg...gTT", "TTggTgTgggT...TTT", "TTTTggggggt...gTT", "TTgrg,T,TTT...iTT", "TT,,T,,,,TT...gTT", "Tgggggggggg...ggT", "T~~~~~~~~~~~~~~~T", "T~~~~~~~~~~~~~~~T", "Tgggggggggg...ggT", "TTggggggggg...gTT", "TTgggggTggg...gTT", "TTgggggg,,,...TTT", "TTgggggT,,,...gTT", "TTgggggg,,T...gTT", "TTgggggg,,,...TTT", "TTgTggTgTgg...gTT", "TTgg,T,,Tgg...gTT", "TTggT,,,ggT...gTT", "TTgg,,,,g.....gTT", "TTgg,T,TT...ggTTT", "TTggggggt...gggTT", "TTggggw=====gggTT", "TTTgTgw===wwgggTT", "TTggggw===wwwwwTT", "Tgggggg.....ggggT", "TOOOOOOOOOOOOOOOT", "Tggggggggg...gggT", "TTgggggggg....gTT", "TTTgggTTT,,...gTT", "TTgTgT,,,,,...gTT", "TTTggggTgg,...gTT", "TTTgggT,,,,...TTT", "TTggTg,Ti,,...gTT", "TTggTT,,,,t...gTT", "TTTgTgggTgg...gTT", "TTgTgggggTg...gTT", "TT,TT,gTggg...gTT", "TT,,,,,T,gg...gTT", "TT,,,,,,,gT...gTT", "TTTg,,,,,gg...gTT", "TTgg,,,,T.....gTT", "TTgTT,,.....TTgTT", "TTggTgs...gggggTT", "TTggggg...gTgggTT", "TTTTTTT.%.TTTTTTT"], "rob": ["TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTTTTTTTTTTTTgMgTTTTTTTTTTTTTTTTTTTTTTTTT", "TgggggTggggTgTg............MgTTggTTggigggTgggggTgggggT", "TggT,,,ggggTT..............MgggggggTgggTgggggggggTgggT", "Tggg,,,gggTgg........===...MggwwwTgggggTgggTgggg,,,,gT", "TgggiT,,Tt......,,i,twwwTT.MggwwwTgggTgTgggggggT,T,sgT", "..............T,,g,,,wwwgT.M..=wwggggTTggg,,,..gT,,...", "@.............T,,gTT,wwwgggM..=wwggggg,,T,........,..%", "...........,,gT,Tg,,,wwwgggM......ggTg,,,,............", "Tgsg,,,Tgg,,Tgg,TgTT,wwwgggMg,........................", "TggT,TT,gTgrggg,,ggTTggrgggMg,.............TTgggt.....", "TgggTgggTggggTggggggggggTggMg,,TT..........gggggTTgTTT", "TTggTggTggTggggggggTgTggTTgMgggTggtgTgggggTTggggbggTgT", "TTTTTTTTTTTTTTTTTTTTTTTTTTgMgTTTTTTTTTTTTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"], "r3": ["TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTTTgRgTTTTTTTTTTTTTTTTgYgTTTTTTTTTTTTTTTTT", "TTgTgggggTgggTTgggRg,,,,,,TTggggTggggYgggggggggggggTgTgT", "Tgg,,rg..ggggTggggRgT,,,T,,gggTggggggYgggggggggTggggTgTT", "Tgg,T,g..TggggTgggRg,,,tT,,ggigggggggYggTTggggTggTgggggT", "TggT,.............R...,..T,gggggggTggYg,,TggggggTgTTgsgT", "..................R...g..,wwwTTggg,,gYg,wwwgggggTgggg...", "@.................R.......=wwTgTTT,,gY.,wwwgggtgTgggg..%", "......Tt,,T,T,TgggRgg.....=wwgggTTT,gY..===.............", "Tgsg,,r,,,g,,,TgggRgg.....===........Y..===.............", "TgTgggT,,,T,,,,gggRgggggg,===........Y..................", "TgTgTg,T,,gg,,,gggRgggTgg,===........YgggbTggTgggggggggT", "TTggggggTgggTi,gggRggTgTg,,,TTgTitgTgYggggggggggggggggTT", "TTTTTTTTTTTTTTTTTgRgTTTTTTTTTTTTTTTTgYgTTTTTTTTTTTTTTTTT", "TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"], "r11": ["TTTTTTT.@.TTTTTTT", "TTTgggg...gggggTT", "TTggggT...sggTTTT", "TTgTgTg...,TgTgTT", "TTggggT...,gTggTT", "TTggTgg...gggggTT", "TTTgTgg...gbgggTT", "TTggggT.....gggTT", "TTgggT,Tr.....gTT", "TTgggg,,,,g...gTT", "TTg,T,,,T,g...gTT", "TTT,,Tggggg...tTT", "TTggg,TTg.....gTT", "TTggg,,,g...gggTT", "TTggT,,,T....ggTT", "TT,,T,,,,,....TTT", "TT,,,,,T,,,...gTT", "TT,wwwwwww,...gTT", "Tgggggggggg...ggT", "TYYYYYYYYYYYYYYYT", "Tggggggggg....ggT", "TTggggTggg...TTTT", "TTgggggggg...TgTT", "TTggggiggt...gTTT", "TTgggggi,,...ggTT", "TTTgggg,T,....TTT", "TTgTggggggT...TTT", "TTggTgggggg...gTT", "TTgTgTTTgTg...gTT", "TTggggggTgg...TTT", "TTgT,,,,T,,...TTT", "TTggT,,,,,,...gTT", "TTgggTgg,,,...gTT", "TTgggggg,,,...gTT", "TTggggg,,T,...tTT", "TTgTggg,T,T...gTT", "TTggggT,,,....gTT", "Tggggggggg...gggT", "TUUUUUUUUUUUUUUUT", "Tgggggggggg...ggT", "TTgTgTg,,,T...gTT", "TTgTggg,T,g...gTT", "TTgggggTTTg...gTT", "TTTgggggggg...iTT", "TTggggTgggg...gTT", "TTgTTgTggg....gTT", "TTgggggggg...ggTT", "TTggTggggg...ggTT", "TTgggggggg....gTT", "TTgggggTggg...gTT", "TTggggTgg.....gTT", "TTggggggt...gggTT", "TTggggg.....gggTT", "TTggg.....gggggTT", "TTgTg...ggggTggTT", "TTggg.s...gggggTT", "TTTgg.....gggggTT", "TTTTT...%.TTTTTTT"]};
const LONG_ROUTE_MOVED = {};   // objekter flyttet ut av den gamle korridoren, per rute
const longRouteTrainer = (r, k) => `${r}_t${k}`;
(() => {
  const TABLES = { hc: 'hc', smorekoppen: 'smorekoppen', omega: 'omega', berg: 'berg', aarhonen: 'aarhonen', nabla: 'nabla' };
  // Møtetabell per rute: artene fra begge naboregionene, nivåer mellom fagmesterne
  for (const [id, R] of Object.entries(LONG_ROUTES)) {
    const names = [...new Set([R.a, R.b].flatMap(r => (ENCOUNTERS[TABLES[r]] || []).map(row => row[0])))].filter(n => ID[n] !== undefined);
    ENCOUNTERS['lang_' + id] = names.map(n => [n, R.lv[0], R.lv[1], 10]);
    const pool = names.length ? names : ['Vørtel'];
    R.roles.forEach((role, k) => {
      const lvl = R.lv[0] + Math.round((R.lv[1] - R.lv[0]) * k / Math.max(1, R.roles.length - 1)), pick = j => pool[(k * 3 + j * 5 + id.length) % pool.length];
      TRAINERS[longRouteTrainer(id, k)] = { name: role, team: k % 2 ? [[pick(0), lvl], [pick(1), lvl], [pick(2), lvl]] : [[pick(0), lvl], [pick(1), lvl + 1]],
        before: [`Lang tur, ikke sant? ${R.name.split('–')[1].trim()} er perfekt for en kamp.`], after: ['Du har god kondis. Lykke til videre!'], money: lvl * 45 };
      if (typeof D !== 'undefined') D[longRouteTrainer(id, k)] = { pre_battle: [`Lang tur, ikke sant? ${R.name.split('–')[1].trim()} er perfekt for en kamp.`], win: ['Du har god kondis. Lykke til videre!'], repeat: ['Jeg trener litt mer her ute.'] };
    });
  }
  const REG = r => (typeof REGION_NAMES !== 'undefined' && REGION_NAMES[r]) || r;
  for (const [id, R] of Object.entries(LONG_ROUTES)) {
    const rows = LONG_ROUTE_ROWS[id], H = rows.length, W = rows[0].length;
    defineMap(id, { name: R.name, region: R.region, w: W, h: H, base: 'T',
      build(m) {
        getMap(OW);   // sørg for at korridoren er ryddet (og flyttede objekter registrert)
        let t = 0, it = 0, rel = 0, sg = 0;
        const moved = LONG_ROUTE_MOVED[id] || [];
        m.ascii(0, 0, rows, {
          '@': (x, y) => { m.warp(x, y, { to: OW, at: id + '_a' }); m.anchor('a', R.horiz ? x + 1 : x, R.horiz ? y : y + 1); return '.'; },
          '%': (x, y) => { m.warp(x, y, { to: OW, at: id + '_b' }); m.anchor('b', R.horiz ? x - 1 : x, R.horiz ? y : y - 1); return '.'; },
          t: (x, y) => {
            const k = t++; if (k >= R.roles.length) return 'g';
            const dir = rows[y][x - 1] === '.' ? 'left' : rows[y][x + 1] === '.' ? 'right' : rows[y - 1]?.[x] === '.' ? 'up' : 'down';
            m.npc(x, y, { trainer: longRouteTrainer(id, k), dir, color: '#0f766e' }); return 'g';
          },
          i: (x, y) => { const [item, qty] = R.items[it % R.items.length]; m.item(x, y, { item, qty, flag: `${id}_i${it++}` }); return 'g'; },
          s: (x, y) => { const first = sg++ === 0; m.sign(x, y, `${R.name}: ${REG(R.a)} ↔ ${REG(R.b)}. ${first ? 'Lang tur videre til ' + REG(R.b) + '. Ville Siving-Mon i det høye gresset.' : REG(R.b) + ' rett fram.'}`); return '.'; },
          r: (x, y) => { const o = moved[rel++]; if (o) m.objects[x + ',' + y] = Object.assign({}, o, { x, y, dir: o.type === 'npc' ? 'down' : o.dir }); return 'g'; },
          b: (x, y) => { m.objects[x + ',' + y] = { x, y, type: 'deco', img: 'bench', auto: true }; return 'g'; },
        });
        m.zone(0, 0, W, H, 'lang_' + id);
      } });
    // Bykartet: korridoren fylles med trær; porter i hver ende
    (MAP_DEFS[OW].after ||= []).push(ow => {
      const [x0, y0, x1, y1] = R.ow.fill, out = [];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const o = ow.objects[x + ',' + y];
        if (o) { if (o.type !== 'deco') out.push(o); delete ow.objects[x + ',' + y]; }
        ow.tiles[y][x] = 'T';
      }
      ow.zones = ow.zones.filter(z => !(z.x >= x0 && z.x + z.w - 1 <= x1 && z.y >= y0 && z.y + z.h - 1 <= y1));
      LONG_ROUTE_MOVED[id] = out;
      for (const [k, at, door] of [['a', R.ow.aAt, R.ow.a], ['b', R.ow.bAt, R.ow.b]]) {
        ow.tiles[door[1]][door[0]] = ':';
        ow.objects[door[0] + ',' + door[1]] = { x: door[0], y: door[1], type: 'warp', to: id, at: k, longRoute: id };
        ow.anchors[id + '_' + k] = { x: at[0], y: at[1] };
      }
    });
  }
})();
// Porten i bykartet tegnes som en liten portal i stein med navnet på ruta
if (typeof drawObject === 'function') {
  const lrBaseDraw = drawObject;
  drawObject = function (ctx, m, o, px, py, ms, t) {
    if (!o.longRoute) return lrBaseDraw(ctx, m, o, px, py, ms, t);
    ctx.fillStyle = '#57534e'; ctx.fillRect(px + 2, py + 2, 28, 28); ctx.fillStyle = '#1c1917'; ctx.fillRect(px + 8, py + 8, 16, 22);
    ctx.fillStyle = '#facc15'; ctx.font = 'bold 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText(LONG_ROUTES[o.longRoute].region.replace('rute_', 'R'), px + 16, py + 8);
  };
}
// Lagringer som står i en gammel korridor (nå skog): flytt til porten på nordsiden/vestsiden av ruta
function longRouteRelocate(save) {
  if (!save || save.map !== OW) return false;
  for (const [id, R] of Object.entries(LONG_ROUTES)) {
    const [x0, y0, x1, y1] = R.ow.fill;
    if (save.x >= x0 && save.x <= x1 && save.y >= y0 && save.y <= y1) { const a = getMap(OW).anchors[id + '_a']; save.x = a.x; save.y = a.y; save.lvl = 0; return true; }
  }
  return false;
}
