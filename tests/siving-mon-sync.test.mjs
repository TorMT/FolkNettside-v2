import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// V8 A1: treveis sammenslåing av lagringer (games/siving-mon/js/sync.js)
test("Siving-Mon sync merges three ways without blind union of money, bag or monsters", () => {
  const ctx = { localStorage: { getItem: () => null, setItem() {} }, window: { addEventListener() {} }, document: {}, console };
  vm.createContext(ctx); vm.runInContext(readFileSync(new URL('../games/siving-mon/js/sync.js', import.meta.url), 'utf8'), ctx);
  const M = (uid, xp = 100) => ({ uid, species: 1, level: 5, xp });
  const base = { money: 100, bag: { net: 3 }, dex: { seen: [1], caught: [1] }, party: [M('a'), M('b')], box: [], flags: { f1: true }, achievements: {}, map: 'x', x: 1, y: 1 };
  const local = JSON.parse(JSON.stringify(base)); local.money = 150; local.bag.net = 2; local.party.push(M('c')); local.party[0].xp = 180; local.dex.caught.push(2); local.flags.lokal = 1; local.x = 9;
  const server = JSON.parse(JSON.stringify(base)); server.money = 300; server.bag.net = 5; server.party = server.party.filter(m => m.uid !== 'b'); server.party.push(M('t')); server.achievements.tisk = { at: 1 }; server.flags.f1 = false;
  const r = ctx.mergeSaves(base, local, server);
  const ok = (c, m) => assert.ok(c, m);
  ok(r.save.money === 350, 'penger: server + lokal endring (100→150, 100→300 ⇒ 350) ' + r.save.money);
  ok(r.save.bag.net === 4, 'sekk: 3→2 lokalt, 3→5 server ⇒ 4 ' + r.save.bag.net);
  ok(r.save.party.map(m => m.uid).join() === 'a,c,t', 'monstre: b byttet bort, c fanget lokalt, t mottatt ' + r.save.party.map(m => m.uid));
  ok(r.save.party[0].xp === 180, 'lokal XP beholdes');
  ok(r.save.dex.caught.includes(2) && r.save.achievements.tisk && r.save.flags.lokal === 1 && r.save.flags.f1 === false, 'dex, prestasjoner og flagg fra begge');
  ok(r.save.x === 9, 'posisjon fra denne enheten');
  ok(r.received.map(m => m.uid).join() === 't' && r.gone.map(m => m.uid).join() === 'b' && r.conflicts.length === 0, 'mottatt/borte/ingen konflikter');
  const l2 = JSON.parse(JSON.stringify(base)); l2.rival = 'A'; const s2 = JSON.parse(JSON.stringify(base)); s2.rival = 'B';
  const r2 = ctx.mergeSaves(base, l2, s2); ok(r2.save.rival === 'B' && r2.conflicts.join() === 'rival', 'ekte konflikt: serveren vinner og feltet rapporteres');
  const r3 = ctx.mergeSaves(null, local, server); ok(['a','b','c','t'].every(u => r3.save.party.some(m => m.uid === u)) && r3.save.money === 150, 'uten base: union av monstre (serveren rydder etter eierloggen), denne enhetens tall som før');
  const sv = JSON.parse(JSON.stringify(base)); sv.party = []; sv.box = [M('a'), M('b')];
  ok(ctx.mergeSaves(base, base, sv).save.party.length >= 1, 'laget blir aldri tomt');
});
