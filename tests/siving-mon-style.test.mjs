import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";

// V19 fase 1: felles stil – pikselikoner, pikselfont (lokal fil, åpen lisens), bredt utsnitt på PC.
const G = f => readFileSync(new URL("../games/siving-mon/" + f, import.meta.url), "utf8");

test("Siving-Mon pixel icons are valid 16x16 grids using only the shared palette", () => {
  const ctx = {}; vm.createContext(ctx); vm.runInContext(G("js/ui-style.js") + ";this.P=PIX_PAL;this.I=PIX_ICONS;", ctx);
  const { P, I } = ctx;
  assert.ok(Object.keys(I).length >= 18);
  for (const [k, rows] of Object.entries(I)) {
    assert.equal(rows.length, 16, k);
    for (const r of rows) { assert.equal(r.length, 16, k); for (const c of r) assert.ok(c === "." || P[c], `${k}: ukjent farge ${c}`); }
  }
  // telefonen (menyen) bruker ikonene, med emoji bare som reserve
  assert.match(G("js/phone.js"), /pixImg\(k === 'msgs' \? 'phone' : k, 32\) \|\|/);
  for (const k of ["party", "dex", "quests", "bag", "card", "net", "wardrobe", "ach", "map", "sound", "save", "home"]) assert.ok(I[k], k);
});

test("Siving-Mon bundles its pixel font locally with the licence and fills the PC screen", () => {
  for (const f of ["pixelify-sans-latin-400-normal.woff2", "pixelify-sans-latin-700-normal.woff2", "OFL-pixelify-sans.txt"]) assert.ok(existsSync(new URL("../games/siving-mon/assets/fonts/" + f, import.meta.url)), f);
  const css = G("css/style.css");
  assert.match(css, /@font-face \{ font-family: 'Pixelify Sans'/);
  assert.doesNotMatch(css, /fonts\.googleapis|fonts\.gstatic/);
  assert.match(css, /aspect-ratio: var\(--view-ar/);
  assert.match(G("js/world.js"), /let VIEW_W = 20/);
  assert.match(G("js/game.js"), /Math\.max\(20, Math\.min\(30, Math\.round\(VIEW_H \* availW/);
  assert.ok(G("index.html").indexOf('js/ui-style.js') > G("index.html").indexOf('js/ui.js'));
});

test("SivPhone: menyen er en telefon med meldinger, merker og retur til hjemskjermen", () => {
  const phone = G("js/phone.js"), game = G("js/game.js");
  assert.match(phone, /function phoneHome\(tiles\)/);
  assert.match(phone, /function phoneMessages\(/);
  assert.match(phone, /phoneSeen/);
  assert.match(game, /await phoneHome\(tiles\)/);
  assert.match(game, /run\.msgs = messagesPanel/);
  assert.match(G("index.html"), /js\/phone\.js/);
});

test("Kampeffekter: risting, skadetall, overganger per motstander og angrepskort i både enkel- og dobbeltkamp", () => {
  const fx = G("js/battle-fx.js"), battle = G("js/battle.js"), dbl = G("js/double.js");
  for (const k of ["fight", "run"]) { const g = fx.match(new RegExp(k + ': \\[([^\\]]+)\\]'))[1].match(/"([^"]+)"/g); assert.equal(g.length, 16); for (const r of g) assert.equal(r.length, 18); }
  for (const src of [battle, dbl]) { assert.match(src, /BFX\.begin\(ctx, now\)/); assert.match(src, /BFX\.end\(ctx\)/); assert.match(src, /battleIntroFx\(/); assert.match(src, /moveCard\(id/); assert.match(src, /battleActions\(\[/); }
  assert.match(battle, /BFX\.number\(/); assert.match(dbl, /BFX\.number\(/);
  assert.match(fx, /kind === 'wild'/); assert.match(fx, /FAGMESTER!/);
  assert.match(fx, /prefersReducedMotion/);   // ingen risting for dem som har bedt om mindre bevegelse
  assert.match(G("index.html"), /js\/battle-fx\.js/);
});

test("Vind: trær bøyer seg rundt foten, gresset legger seg, løv i vindkast, styrke etter været", () => {
  const w = G("js/wind.js"), t = G("js/terrain.js");
  assert.match(w, /function windAt\(/);
  assert.match(w, /drawForest = function/);
  assert.match(w, /windShear\(ctx/);
  assert.match(w, /thunder: 2\.3/);
  assert.match(w, /prefersReducedMotion/);
  assert.match(t, /windAt\(mx, my\) \* 3\.2/);
  assert.match(G("index.html"), /js\/weather\.js"><\/script>\n<script src="js\/wind\.js/);
});

test("Sprites fase 4: nye startere og legender, plattformer på bakken, svevende monstre", () => {
  const b = G("js/battle.js"), fx = G("js/battle-fx.js");
  assert.match(b, /const EPOS = \{ x: 468, y: 190, s: 2\.0 \}, PPOS = \{ x: 172, y: 266, s: 2\.5 \}/);
  assert.match(fx, /lift\(species, scale/);
  assert.match(G("js/double.js"), /BFX\.lift\(S\.mon\.species/);
  for (const id of [101, 301, 401, 115, 1210]) for (const p of [`assets/monsters/front/${id}.png`, `assets/monsters/back/${id}.png`, `assets/animations/monsters/${id}_front.png`, `assets/v6/shiny/front/${id}.png`])
    assert.ok(existsSync(new URL("../games/siving-mon/" + p, import.meta.url)), p);
});

test("Professor Mørchs hus: spiraltrapp med 3D-scene, Sverre Steen velger starter og ber om modellskipet", () => {
  const maps = G("js/data/maps.js"), story = G("js/data/story.js"), dlg = G("js/data/dialogue.js"), mo = G("js/morch.js");
  assert.match(maps, /m\.building\(73, 13, 9, 4, 'Professor Mørchs hus'/);
  assert.match(maps, /interior\('mts_top', 'Professor Mørchs hus – 3\. etasje'/);
  assert.match(maps, /to: 'mts_top', at: 'trapp', dir: 'down', event: 'morch_opp'/);
  assert.match(maps, /to: 'mts', at: 'trapp', dir: 'down', event: 'morch_ned'/);
  assert.match(story, /await morchClimb\(true\)/);
  assert.match(story, /SCENES\.morch_modell\); G\.set\('mh_quest_started'\)/);
  assert.match(dlg, /\['Sverre Steen', 'Da er det ikke en enhetsfeil\./);
  assert.match(mo, /async function morchClimb\(up\)/);
  assert.match(mo, /prefersReducedMotion/);
  assert.match(mo, /function morchRelocate\(save\)/);
  assert.doesNotMatch(story + dlg + maps + G("js/quests.js"), /Marinteknisk senter/);
});

test("Sikksakk-ruter: bro over stien, trapper til platåer, elv med bru og egen palett per rute", () => {
  const src = G("js/data/long-routes.js"), rows = JSON.parse(src.match(/const LONG_ROUTE_ROWS = (.*?);\n/s)[1]);
  for (const [id, r] of Object.entries(rows)) {
    const flat = r.join("");
    assert.ok((flat.match(/H/g) || []).length >= 4, id + ": bro over stien");
    assert.ok((flat.match(/S/g) || []).length >= 3, id + ": trapper");
    assert.ok((flat.match(/h/g) || []).length >= 100, id + ": platåer");
    assert.ok((flat.match(/=/g) || []).length >= 4, id + ": bru over elva");
    assert.ok(Math.min(r.length, r[0].length) >= 27, id + ": bredere kart");
  }
  assert.match(src, /H: \(x, y\) => \{ m\.decks\.set\(x \+ ',' \+ y, longRouteDeckAxis\(rows, x, y\)\)/);
  for (const t of ["park", "myr", "industri", "fjell", "lov"]) assert.match(src, new RegExp(`theme: '${t}'`));
  assert.match(G("js/world.js"), /outdoor = \(m\.id === 'trondheim' \|\| m\.outdoor\)/);
});

test("Liv i verden: porter på rutene, utsiktspunkt med hvile, dyreliv, folk ser seg rundt (ikke trenere)", () => {
  const life = G("js/life.js"), story = G("js/data/story.js"), routes = G("js/data/long-routes.js");
  assert.match(life, /function drawRouteGates\(/);
  assert.match(life, /async function viewPanorama\(theme, title\)/);
  assert.match(life, /o\.type !== 'npc' \|\| o\.trainer/);          // trenere snur seg aldri (synslinjer uendret)
  assert.match(life, /lifeReduced\(\)/);
  assert.doesNotMatch(life, /\bconst placeName\b|function placeName\b/);   // navnet finnes i net.js
  assert.match(routes, /m\.thing\(x, y, \{ img: 'bench', talk: 'lang_utsikt'/);
  assert.match(story, /E\.lang_utsikt = async G =>/);
  assert.match(G("index.html"), /js\/wind\.js"><\/script>\n<script src="js\/life\.js/);
});

test("Dialog og lyd: navneskilt, stemme per person, omgivelseslyd og innstillinger", () => {
  const ui = G("js/ui.js"), v = G("js/voice.js"), ex = G("js/extras.js");
  assert.match(ui, /tag\.className = 'dlg-name'/);
  assert.match(ui, /Voice\.letter\(speaker, chars\[shown\]\)/);
  assert.match(ui, /reveal\(chars\.length, true\); return; \}/);   // å hoppe over teksten gir ikke en byge av pip
  assert.match(v, /'Sverre Steen': \{ f: 150/);
  assert.match(v, /function|letter\(name, ch\)/);
  assert.match(v, /set\(this\.nodes\.rain\.g, outdoor && wet/);
  assert.match(ex, /voice: true, amb: 0\.5, live: true \}/);
  assert.match(ex, /data-n="amb"/); assert.match(ex, /data-b="voice"/);
  assert.match(G("index.html"), /js\/life\.js"><\/script>\n<script src="js\/voice\.js/);
});

test("XP-stolpe: teller opp, nivåtallet følger stolpen, «NIVÅ OPP!»", () => {
  const b = G("js/battle.js");
  assert.match(b, /S\.xpShown = Math\.min\(mon\.xp, S\.xpShown \+ span \* dt \/ 0\.9\)/);
  assert.match(b, /ctx\.fillText\(`Lv \$\{shownLv\}`/);
  assert.match(b, /BFX\.levelUp\(PPOS\)/);
  assert.match(G("js/battle-fx.js"), /text: 'NIVÅ OPP!'/);
});

test("Start: lett opplæringskamp, rivalen venter utenfor Mørchs hus (tap = RAPIDO), fugler og løv i verdenskoordinater", () => {
  const story = G("js/data/story.js"), maps = G("js/data/maps.js"), tr = G("js/data/trainers.js");
  assert.match(story, /runaway\.tutorialWeak = 0\.3/);
  assert.match(G("js/battle.js"), /a\.mon\.tutorialWeak/);
  assert.match(story, /E\.rival_ute = async G =>/);
  assert.doesNotMatch(story.slice(story.indexOf("E.havbasseng_hendelse"), story.indexOf("E.rival_ute")), /G\.battle\('rival_prolog'/);
  assert.match(maps, /m\.event\(ex, ey, \{ id: 'rival_ute' \}\)/);
  assert.doesNotMatch(tr.match(/rival_prolog: .*$/m)[0], /tutorial: true/);
  assert.match(G("js/life.js"), /b\.x - ox/); assert.match(G("js/wind.js"), /l\.x - ox/);
  assert.match(G("js/morch.js"), /function morchStairMark\(/);
});
