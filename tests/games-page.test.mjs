import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {GAMES,gamesPageHTML} from "../src/games/games-page.js";
import {PRIMARY_NAV,renderTopShell} from "../src/shell/navigation.js";

test("Spill tab is in the primary navigation and marks itself active",()=>{
  assert.ok(PRIMARY_NAV.some(item=>item.id==="spill"&&item.route==="/spill"));
  const html=renderTopShell("spill",{coursesLabel:"Courses"});
  assert.match(html,/data-go="\/spill" class="active"/);
  assert.match(html,/mobile-more-menu[\s\S]*data-go="\/spill"/);
});

test("Siving-Mon is the featured game and links to a file that exists",()=>{
  assert.equal(GAMES[0].id,"siving-mon");
  const html=gamesPageHTML();
  assert.match(html,/class="games-featured" data-game="siving-mon"/);
  assert.match(html,/href="\.\/games\/siving-mon\/index\.html"/);
  assert.ok(existsSync(new URL("../games/siving-mon/index.html",import.meta.url)));
});

test("Siving-Mon only accepts the exact NTNU endpoint or a localhost override",()=>{
  const config=readFileSync(new URL("../games/siving-mon/js/config.js",import.meta.url),"utf8");
  assert.match(config,/https:\/\/tormt\.folk\.ntnu\.no\/v2-api\/sivingmon\.php/);
  assert.match(config,/\['localhost', '127\.0\.0\.1'\]/);
  const endpoints=JSON.parse(readFileSync(new URL("../data/service-endpoints.json",import.meta.url),"utf8"));
  assert.equal(endpoints.sivingMon.endpoint,"https://tormt.folk.ntnu.no/v2-api/sivingmon.php");
});

function loadGame(files){
  return import("node:vm").then(vm=>{
    const ctx={performance:{now:()=>0}};vm.createContext(ctx);
    for(const f of files)vm.runInContext(readFileSync(new URL(`../games/siving-mon/js/${f}`,import.meta.url),"utf8"),ctx);
    return {ctx,vm};
  });
}

test("Siving-Mon data references only defined moves, species, items and encounter tables",async()=>{
  const {ctx,vm}=await loadGame(["data.js"]);
  const D=vm.runInContext("({TYPES,TYPE_ORDER,TYPE_CHART,MOVES,MOVE_POOL,SPECIES,ID,STARTERS,ENCOUNTERS,TRAINERS,LEAGUE,ITEMS,START_BAG,GYM_COUNT})",ctx);
  assert.equal(D.TYPE_ORDER.length,Object.keys(D.TYPES).length);
  for(const [atk,row] of Object.entries(D.TYPE_CHART)){assert.ok(D.TYPES[atk],atk);for(const def of Object.keys(row))assert.ok(D.TYPES[def],`${atk}->${def}`);}
  for(const [id,mv] of Object.entries(D.MOVES))assert.ok(D.TYPES[mv.type],`move ${id}`);
  for(const list of Object.values(D.MOVE_POOL))for(const [,mv] of list)assert.ok(D.MOVES[mv],mv);
  const names=new Set();
  for(const [id,sp] of Object.entries(D.SPECIES)){
    assert.ok(!names.has(sp.name),`duplicate species name ${sp.name}`);names.add(sp.name);
    assert.ok(D.TYPES[sp.type],`species ${id} type`);
    assert.ok(sp.learn.some(([lv])=>lv===1),`${sp.name} has a level 1 move`);
    for(const [lv,mv] of sp.learn)assert.ok(D.MOVES[mv]&&lv>=1,`${sp.name} learns ${mv}`);
    if(sp.evo)assert.ok(D.SPECIES[sp.evo[1]],`${sp.name} evolves to missing ${sp.evo[1]}`);
  }
  assert.ok(Object.keys(D.SPECIES).length>=100,"at least 100 species");
  for(const n of D.STARTERS)assert.ok(D.ID[n],n);
  for(const [zone,list] of Object.entries(D.ENCOUNTERS))for(const [n,min,max] of list)assert.ok(D.ID[n]&&min<=max,`${zone}: ${n}`);
  for(const [id,tr] of Object.entries(D.TRAINERS)){
    for(const [n] of tr.team)assert.ok(D.ID[n],`trainer ${id} species ${n}`);
    for(const item of Object.keys(tr.reward||{}))assert.ok(D.ITEMS[item],`trainer ${id} item ${item}`);
  }
  for(const k of Object.keys(D.START_BAG))assert.ok(D.ITEMS[k]);
  assert.equal(Object.values(D.TRAINERS).filter(t=>t.gym).length,D.GYM_COUNT);
  for(const id of D.LEAGUE)assert.ok(D.TRAINERS[id]);
});

test("Siving-Mon map: every door, trainer, gate and zone is reachable from the start",async()=>{
  const {ctx,vm}=await loadGame(["data.js","world.js"]);
  vm.runInContext("buildWorld()",ctx);
  const W=vm.runInContext("({map,doors,npcs,gates,zones,SPAWN,TILES,TRAINERS,ENCOUNTERS,MAP_W,MAP_H,TOWNS})",ctx);
  const walk=(x,y)=>{const ch=(W.map[y]||[])[x];return ch==="G"||(W.TILES[ch]&&(W.TILES[ch].walk||W.TILES[ch].field));}; // all gates open, all field moves available
  const seen=new Set([W.SPAWN.x+","+W.SPAWN.y]),queue=[[W.SPAWN.x,W.SPAWN.y]];
  while(queue.length){const [x,y]=queue.pop();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+dx)+","+(y+dy);if(!seen.has(k)&&walk(x+dx,y+dy)){seen.add(k);queue.push([x+dx,y+dy]);}}}
  const near=key=>{const [x,y]=key.split(",").map(Number);return [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>seen.has((x+dx)+","+(y+dy)));};
  for(const key of Object.keys(W.doors))assert.ok(seen.has(key),`door ${key} ${JSON.stringify(W.doors[key])}`);
  for(const [key,n] of Object.entries(W.npcs)){assert.ok(W.TRAINERS[n.trainer],`npc ${n.trainer}`);assert.ok(near(key),`trainer ${n.trainer} at ${key}`);}
  for(const key of Object.keys(W.gates))assert.ok(seen.has(key),`gate ${key}`);
  for(const z of W.zones){
    assert.ok(W.ENCOUNTERS[z.table],z.table);
    let ok=false;for(let y=z.y;y<z.y+z.h;y++)for(let x=z.x;x<z.x+z.w;x++)if(W.TILES[W.map[y][x]].enc&&seen.has(x+","+y))ok=true;
    assert.ok(ok,`zone ${z.table} has a reachable encounter tile`);
  }
  const used=new Set(Object.values(W.npcs).map(n=>n.trainer));
  for(const [id,tr] of Object.entries(W.TRAINERS))if(!tr.gym&&!tr.league)assert.ok(used.has(id),`trainer ${id} is placed on the map`);
  const F=vm.runInContext("FIELD_MOVES",ctx);
  for(const [id,f] of Object.entries(F)){assert.ok(W.TRAINERS[f.badge]&&W.TRAINERS[f.badge].gym,id);assert.ok(W.TILES&&Object.values(W.TILES).some(t=>t.field===id)||id==="lys",`field move ${id} is used on the map`);}
  for(const t of W.TOWNS)assert.ok(Object.values(W.doors).some(d=>d.kind==="gym"&&d.id===t.gym),t.name);
});
