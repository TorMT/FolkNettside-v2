// Siving-Mon – lange ruter mellom byene på hovedruta (V17).
// Den korte forbindelsen i bykartet erstattes av en port til et eget rutekart med gress, trenere, gjenstander,
// dammer med bruer og de samme feltbarrierene som før (vann, etsing, moment, induksjon, sprenging, motorsag,
// konstruksjon), så rekkefølgen i historien er uendret. Objekter som sto i den gamle korridoren (skilt, en trener,
// en bjelke i Tre-oppdraget) flyttes inn i rutekartet med samme ID og flagg. Kartene er laget av en generator med
// løser (ikke i repoet) som sjekker at ruta henger sammen og at hver barriere må forseres.
// V19 fase 5: rutene går i sikksakk over et bredere kart (27 × 60). Midt på ruta går stien først UNDER en bro mellom
// to platåer, så går den opp trappa (S) til det ene platået og krysser OVER den samme broen. Lenger ned krysser stien
// en elv på en bru, og ved utgangen ligger et utsiktspunkt på et lite platå. Kartene lages av en generator med løser
// (ikke i repoet) som bruker samme nivålogikk som levelMove: ruta henger sammen, broen krysses, og hver barriere må forseres.
// Tegn: T trær · . sti · g gress · , høyt gress (møter) · w dam/elv · = bru · @/% dører · t trener · i gjenstand
//       s skilt · r plass til flyttet objekt · b benk · h platå · | platåkant · S trapp · H bro over stien (nivå 1)
//       ~ E O M R Y U feltbarrierer
const LONG_ROUTES = {
  r9:  { name: 'Rute 9 – Kjemistien', region: 'rute_9', a: 'hc', b: 'smorekoppen', lv: [18, 23], theme: 'park', horiz: false,
         ow: { fill: [118, 69, 123, 80], a: [120, 69], b: [120, 80], aAt: [120, 68], bAt: [120, 81] },
         roles: ['Labløper', 'Prosesstudent', 'Turgåer med kolbe', 'Kjemistudent'], items: [['kaffe', 2], ['monkapsel', 3], ['espresso', 1]] },
  r12: { name: 'Rute 12 – Verkstedveien', region: 'rute_12', a: 'smorekoppen', b: 'omega', lv: [25, 30], theme: 'myr', horiz: false,
         ow: { fill: [122, 109, 127, 120], a: [124, 109], b: [124, 120], aAt: [124, 108], bAt: [124, 121] },
         roles: ['Sveiselærling', 'Truckfører', 'Maskinstudent', 'Verkstedmester på tur'], items: [['espresso', 1], ['prokapsel', 2], ['kaffe', 3]] },
  rob: { name: 'Rute 13 – Kabelgata', region: 'rute_13', a: 'berg', b: 'omega', lv: [32, 37], theme: 'industri', horiz: true,
         ow: { fill: [107, 128, 114, 131], a: [107, 129], b: [114, 129], aAt: [106, 129], bAt: [115, 129] },
         roles: ['Linjemontør', 'Elektrostudent', 'Kabelinspektør', 'Geolog på avveie'], items: [['prokapsel', 2], ['espresso', 2], ['statuskur', 1]] },
  r3:  { name: 'Rute 3 – Bergsløyfa', region: 'rute_3', a: 'aarhonen', b: 'berg', lv: [39, 44], theme: 'fjell', horiz: true,
         ow: { fill: [67, 128, 78, 131], a: [67, 129], b: [78, 130], aAt: [66, 129], bAt: [79, 130] },
         roles: ['Steinhugger', 'Turleder', 'Bergstudent', 'Snekker på vei hjem'], items: [['prokapsel', 2], ['espresso', 2], ['kaffe', 3]] },
  r11: { name: 'Rute 11 – Skogsveien', region: 'rute_11', a: 'nabla', b: 'aarhonen', lv: [45, 50], theme: 'lov', horiz: false,
         ow: { fill: [46, 109, 51, 120], a: [48, 109], b: [48, 120], aAt: [48, 108], bAt: [48, 121] },
         roles: ['Skogsarbeider', 'Fysikkstudent', 'Orienteringsløper', 'Byggstudent'], items: [['prokapsel', 3], ['espresso', 2], ['statuskur', 1]] },
};
const LONG_ROUTE_ROWS = {"r9":["TTTTTTTTTTTTT@TTTTTTTTTTTTT","TTTTTTTggggs...TTgggggggTTT","TTTTTTTggggT...rTgggggggTTT","TTTTTTTTTTTT...TTgggggggTTT","TTT............TTTTTTTTTTTT","TTT............TggggggggTTT","TTT..TTTTTTTTTTTggwwwgggTTT","TTT..T,,,,,,,,,,,,wwwgggTTT","TTT..T,,,,,,,,,,,,,,ggggTTT","TTT..T,,,,,,,,,,,,,iTTTTTTT","TTT.....................TTT","TTT.....................TTT","TTTTTTTTTTTTTTTTTtTTTT..TTT","T~~~~~~~~~~~~~~~~~~~~~~~~~T","T~~~~~~~~~~~~~~~~~~~~~~~~~T","TTTTT,,,,,,,,TTTTTTtTT..TTT","TTTTT,,,,,,,,...........TTT","TTTTT,,,,,,,,...........TTT","TTTTTTTTTTTTT..TTTTTTTTTTTT","TTT||||||||||..||||||||||TT","TTT|TThhhTTT|..|TThhhhTT|TT","TTT|hhhhhhhh|..|hhhhhhhT|TT","TTT|hhhhhhhhhHHhhhhhhhhh|TT","TTT|hhhhhhhhhHHhhhhhhhhh|TT","TTT|hhhhhhhh|..|hhhhhhhh|TT","TTT|hhhhThhT|..|hhhhhhhT|TT","TTT|hhhhhTTh|..|TThhhhhT|TT","TTT||S|||||||..|||||S||||TT","TTTT..TTTTTTT..TTTTT..TTTTT","TTTT...........TTTTT..TTTTT","TTTT...........TTTTT..TgggT","TTTT,,,,,,,,,,,TTTTT..TgggT","TTTT,,,,,,,,,,,TTTTT..TgggT","Tgggi,,,,,,,,,,TTTTt..TgggT","TgggTTTTggggggggggTT..TgggT","TgggTTTTggwwwgggggTT..TgggT","TgggTTTTggggggggggTT..TgggT","TgggTTTTTTTTTTTTTTTT..TTTTT","TEEEEEEEEEEEEEEEEEEEEEEEEET","TgggTTTTTTTTTTTTTTTT..TTTTT","TTTTTTTTTTTTTTTTTTTT..TTTTT","TTTT..................TTTTT","TTTT..................TTTTT","TTTT..TT,,,,,,,,,,,,,,TTTTT","TTTT..TT,,,,,,,,,,,,,iTTTTT","TTTT..TTTTTTTTTTTTTTTTTTTTT","Twww==wwwwwwwwwwwwwwwwwwwwT","Twww==wwwwwwwwwwwwwwwwwwwwT","TTTT..TTTTTTTTTTTTTTTTTTTTT","TggT..TTTTTTTTTTTTTTTTTTTTT","TggT...........TTTTTTTTTTTT","TggT...........TTTTTTTTTTTT","TggTTT,,,,,,...TT||||||||TT","TggTTT,,,,,,...TT|hhhhhT|TT","TggTTT,,,,,,.....Shhhbhh|TT","TggTTT,,,,,,...TT|hhhhhh|TT","TggTTT,,,,,,...tT|ThhhhT|TT","TggTTTTTTTTs...TT||||||||TT","TTTTTTTTTTTr...TTTTTTTTTTTT","TTTTTTTTTTTTT%TTTTTTTTTTTTT"],"r12":["TTTTTTTTTTTTT@TTTTTTTTTTTTT","TTTgggggggTT...sggggTTTTTTT","TTTgggggggTr...TggggTTTTTTT","TTTgggggggTT...TTTTTTTTTTTT","TTTTTTTTTTTT............TTT","TTTggggggggT............TTT","TTTgggwwwggTTTTTTTTTTT..TTT","TTTgggwww,,,,,,,,,,,,T..TTT","TTTgggg,,,,,,,,,,,,,,T..TTT","TTTTTTTi,,,,,,,,,,,,,T..TTT","TTT.....................TTT","TTT.....................TTT","TTT..TTTTtTTTTTTTTTTTTTTTTT","T~~~~~~~~~~~~~~~~~~~~~~~~~T","T~~~~~~~~~~~~~~~~~~~~~~~~~T","TTT..TTtTTTTTT,,,,,,,,TTTTT","TTT...........,,,,,,,,TTTTT","TTT...........,,,,,,,,TTTTT","TTTTTTTTTTTT..TTTTTTTTTTTTT","TT||||||||||..||||||||||TTT","TT|TThhhhTT|..|TTThhhTT|TTT","TT|Thhhhhhh|..|hhhhhhhh|TTT","TT|hhhhhhhhhHHhhhhhhhhh|TTT","TT|hhhhhhhhhHHhhhhhhhhh|TTT","TT|hhhhhhhh|..|hhhhhhhh|TTT","TT|Thhhhhhh|..|ThhThhhh|TTT","TT|ThhhhhTT|..|hTThhhhh|TTT","TT||||S|||||..|||||||S||TTT","TTTTT..TTTTT..TTTTTTT..TTTT","TTTTT..TTTTT...........TTTT","TgggT..TTTTT...........TTTT","TgggT..TTTTT,,,,,,,,,,,TTTT","TgggT..TTTTT,,,,,,,,,,,TTTT","TgggT..tTTTT,,,,,,,,,,igggT","TgggT..TTggggggggggTTTTgggT","TgggT..TTgggggwwwggTTTTgggT","TgggT..TTggggggggggTTTTgggT","TTTTT..TTTTTTTTTTTTTTTTgggT","TOOOOOOOOOOOOOOOOOOOOOOOOOT","TTTTT..TTTTTTTTTTTTTTTTgggT","TTTTT..TTTTTTTTTTTTTTTTTTTT","TTTTT..................TTTT","TTTTT..................TTTT","TTTTT,,,,,,,,,,,,,,TT..TTTT","TTTTTi,,,,,,,,,,,,,TT..TTTT","TTTTTTTTTTTTTTTTTTTTT..TTTT","Twwwwwwwwwwwwwwwwwwww==wwwT","Twwwwwwwwwwwwwwwwwwww==wwwT","TTTTTTTTTTTTTTTTTTTTT..TTTT","TTTTTTTTTTTTTTTTTTTTT..TggT","TTTTTTTTTTTT...........TggT","TTTTTTTTTTTT...........TggT","TT||||||||TT...,,,,,,TTTggT","TT|Thhhhh|TT...,,,,,,TTTggT","TT|hhbhhhS.....,,,,,,TTTggT","TT|hhhhhh|TT...,,,,,,TTTggT","TT|ThhhhT|Tt...,,,,,,TTTggT","TT||||||||TT...sTTTTTTTTggT","TTTTTTTTTTTT...rTTTTTTTTTTT","TTTTTTTTTTTTT%TTTTTTTTTTTTT"],"rob":["TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT","TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTgggggMgTTTTTTwwTgggggggggTT","TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTgggggMgTTTTTTwwTgggggggggTT","TTTT........TTTTTTT|||||||||TTTTTgggggMgTTTTTTwwTTTTTTTTTTTT","TTTT........TTTTTTT|Thhhhhh|...,,iTTTTMTT.....==....TTTTTTTT","TTTT..TTTT..TTT,,,T|ThhhhhhS...,,,TTTTMTT.....==....TTTTTTTT","TTTT..T,,,..TTT,,,T|hhhhhhh|T..,,,TTTTMTT..TTTwwTT..,,,,,TTT","TggT..T,,,..TTT,,,T|hhhhhhh|T..,,,TTTTMTT..TTTwwTT..,,,,,TTT","TggT..T,,,..TTT,,,T|hhhhhTh|T..,,,gggTMTT..,,TwwTT..,,,,,TTT","TggT..T,,,..TTT,,,T|ThhhhhT|T..,,,gggTMTT..,,TwwTT..,,,,,TTT","TggT..T,,,..TTT,,,T|ThhhhhT|T..,,,gwgTMTT..,,TwwTT..,,,,,TTT","TsTT..T,,,..TTT,,,T|ThhhhTh|T..,,,gwgTMTT..,,TwwTT..,,,,,srT","T.....T,,,..TTT,,,T|||hh||||T..,,,gwgTMTT..,,TwwTT.........T","@.....T,,,..TTTT......HH.......,,,gggTMTT..,,TwwTT.........%","T.....T,,,..TTTT......HH.......,,,gggTMTT..,,TwwTT.........T","TTrTTTT,,,..TTTT..T|||hh||||TTTTTTgggTMTT..,,TwwTTTTTT.TtTTT","TTTTTgg,,,..TTTT..T|ThhhhhT|TTTTTTgggTMTT..,,TwwTTTTTT.TTTTT","TgggTgg,,,..tTTT..T|ThhhhhT|TTTTTTgggTMTT..,,TwwTTTT||S|||TT","TgggTgww,,..TTTT..T|hhhhhhh|TTTTTTTTTTMTT..,,TwwTTTT|hhhT|TT","TgggTgww,i..TTTt..T|hhhhhhh|TTTTTtTTTTMTT..,,TwwTTTT|hhhh|TT","TgggTgwwgT..TTTT..T|hhhhhhhS..........M....,,TwwTTTT|hhhh|TT","TgggTggggT..TTTT..T|hhhhhhh|..........M....,iTwwTTTT|hbhh|TT","TgggTggggT........T|Thhhhhh|TTTTTTTTTTMTTTTTTTwwTTTT|hhhh|TT","TgggTggggT........T|TThhhTT|TTgggggggTMTTTTTTTwwTTTT|ThhT|TT","TTTTTTTTTTTTTTTTTTT|||||||||TTgggggggTMTTTTTTTwwTTTT||||||TT","TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTgggggggTMTTTTTTTwwTTTTTTTTTTTT","TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"],"r3":["TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT","TTTTTTTTTTTTTRTTTTTTTTTTTTTTTTgggggggTYTTTTTTTwwTTTTTTTTTTTT","TTTTTTTTTTTTTRTTTTT|||||||||TTgggggggTYTTTTTTTwwTTTT||||||TT","TgggTggggT...R....T|TThhhTT|TTgggggggTYTTTTTTTwwTTTT|ThhT|TT","TgggTggggT...R....T|Thhhhhh|TTTTTTTTTTYTTTTTTTwwTTTT|hhhh|TT","TgggTggggT..TRTT..T|hhhhhhh|..........Y....,iTwwTTTT|hbhh|TT","TgggTgwwgT..TRTT..T|hhhhhhhS..........Y....,,TwwTTTT|hhhh|TT","TgggTgww,i..TRTt..T|hhhhhhh|TTTTTtTTTTYTT..,,TwwTTTT|hhhh|TT","TgggTgww,,..TRTT..T|hhhhhhh|TTTTTTTTTTYTT..,,TwwTTTT|hhhT|TT","TgggTgg,,,..tRTT..T|ThhhhhT|TTTTTTgggTYTT..,,TwwTTTT||S|||TT","TTTTTgg,,,..TRTT..T|ThhhhhT|TTTTTTgggTYTT..,,TwwTTTTTT.TTTTT","TTrTTTT,,,..TRTT..T|||hh||||TTTTTTgggTYTT..,,TwwTTTTTT.TtTTT","T.....T,,,..TRTT......HH.......,,,gggTYTT..,,TwwTT.........T","@.....T,,,..TRTT......HH.......,,,gggTYTT..,,TwwTT.........%","T.....T,,,..TRT,,,T|||hh||||T..,,,gwgTYTT..,,TwwTT.........T","TsTT..T,,,..TRT,,,T|ThhhhTh|T..,,,gwgTYTT..,,TwwTT..,,,,,srT","TggT..T,,,..TRT,,,T|ThhhhhT|T..,,,gwgTYTT..,,TwwTT..,,,,,TTT","TggT..T,,,..TRT,,,T|ThhhhhT|T..,,,gggTYTT..,,TwwTT..,,,,,TTT","TggT..T,,,..TRT,,,T|hhhhhTh|T..,,,gggTYTT..,,TwwTT..,,,,,TTT","TggT..T,,,..TRT,,,T|hhhhhhh|T..,,,TTTTYTT..TTTwwTT..,,,,,TTT","TTTT..T,,,..TRT,,,T|hhhhhhh|T..,,,TTTTYTT..TTTwwTT..,,,,,TTT","TTTT..TTTT..TRT,,,T|ThhhhhhS...,,,TTTTYTT.....==....TTTTTTTT","TTTT........TRTTTTT|Thhhhhh|...,,iTTTTYTT.....==....TTTTTTTT","TTTT........TRTTTTT|||||||||TTTTTgggggYgTTTTTTwwTTTTTTTTTTTT","TTTTTTTTTTTTTRTTTTTTTTTTTTTTTTTTTgggggYgTTTTTTwwTgggggggggTT","TTTTTTTTTTTTTRTTTTTTTTTTTTTTTTTTTgggggYgTTTTTTwwTgggggggggTT","TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"],"r11":["TTTTTTTTTTTTT@TTTTTTTTTTTTT","TTTgggggggTT...sggggTTTTTTT","TTTgggggggTr...TggggTTTTTTT","TTTgggggggTT...TTTTTTTTTTTT","TTTTTTTTTTTT............TTT","TTTggggggggT............TTT","TTTgggwwwggTTTTTTTTTTT..TTT","TTTgggwww,,,,,,,,,,,,T..TTT","TTTgggg,,,,,,,,,,,,,,T..TTT","TTTTTTTi,,,,,,,,,,,,,T..TTT","TTT.....................TTT","TTT.....................TTT","TTT..TTTTtTTTTTTTTTTTTTTTTT","TYYYYYYYYYYYYYYYYYYYYYYYYYT","TTT..TTTTTTTTTTTTTTTTTTTTTT","TTT..TTtTTTTTT,,,,,,,,TTTTT","TTT...........,,,,,,,,TTTTT","TTT...........,,,,,,,,TTTTT","TTTTTTTTTTTT..TTTTTTTTTTTTT","TT||||||||||..||||||||||TTT","TT|TThhhhTT|..|TTThhhTT|TTT","TT|Thhhhhhh|..|hhhhhhhh|TTT","TT|hhhhhhhhhHHhhhhhhhhh|TTT","TT|hhhhhhhhhHHhhhhhhhhh|TTT","TT|hhhhhhhh|..|hhhhhhhh|TTT","TT|Thhhhhhh|..|ThhThhhh|TTT","TT|ThhhhhTT|..|hTThhhhh|TTT","TT||||S|||||..|||||||S||TTT","TTTTT..TTTTT..TTTTTTT..TTTT","TTTTT..TTTTT...........TTTT","TgggT..TTTTT...........TTTT","TgggT..TTTTT,,,,,,,,,,,TTTT","TgggT..TTTTT,,,,,,,,,,,TTTT","TgggT..tTTTT,,,,,,,,,,igggT","TgggT..TTggggggggggTTTTgggT","TgggT..TTgggggwwwggTTTTgggT","TgggT..TTggggggggggTTTTgggT","TTTTT..TTTTTTTTTTTTTTTTgggT","TUUUUUUUUUUUUUUUUUUUUUUUUUT","TTTTT..TTTTTTTTTTTTTTTTgggT","TTTTT..TTTTTTTTTTTTTTTTTTTT","TTTTT..................TTTT","TTTTT..................TTTT","TTTTT,,,,,,,,,,,,,,TT..TTTT","TTTTTi,,,,,,,,,,,,,TT..TTTT","TTTTTTTTTTTTTTTTTTTTT..TTTT","Twwwwwwwwwwwwwwwwwwww==wwwT","Twwwwwwwwwwwwwwwwwwww==wwwT","TTTTTTTTTTTTTTTTTTTTT..TTTT","TTTTTTTTTTTTTTTTTTTTT..TggT","TTTTTTTTTTTT...........TggT","TTTTTTTTTTTT...........TggT","TT||||||||TT...,,,,,,TTTggT","TT|Thhhhh|TT...,,,,,,TTTggT","TT|hhbhhhS.....,,,,,,TTTggT","TT|hhhhhh|TT...,,,,,,TTTggT","TT|ThhhhT|Tt...,,,,,,TTTggT","TT||||||||TT...sTTTTTTTTggT","TTTTTTTTTTTT...rTTTTTTTTTTT","TTTTTTTTTTTTT%TTTTTTTTTTTTT"]};
const LONG_ROUTE_MOVED = {};
function longRouteDeckAxis(rows, x, y) {
  let l = x, r = x; while (rows[y][l - 1] === 'H') l--; while (rows[y][r + 1] === 'H') r++;
  return rows[y][l - 1] === 'h' || rows[y][r + 1] === 'h' ? 'h' : 'v';
}   // objekter flyttet ut av den gamle korridoren, per rute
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
          b: (x, y) => { m.thing(x, y, { img: 'bench', talk: 'lang_utsikt', auto: true }); return 'g'; },   // utsiktspunkt: sett deg og se utover (js/life.js)
          // bro over stien: stien går under (nivå 0), platå-veien over (nivå 1). Retningen er mot landkaret i enden av broa.
          H: (x, y) => { m.decks.set(x + ',' + y, longRouteDeckAxis(rows, x, y)); return '.'; },
        });
        m.zone(0, 0, W, H, 'lang_' + id);
        m.outdoor = true;                                                    // terrengtegning som i bykartet
        if (typeof setTheme === 'function') setTheme(m, 0, 0, W, H, THEME_KEYS.indexOf(R.theme) + 1);   // egen palett per rute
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
