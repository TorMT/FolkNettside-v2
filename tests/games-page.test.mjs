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

test("Siving-Mon data references only defined moves, species and encounter tables",async()=>{
  const vm=await import("node:vm");
  const ctx={};vm.createContext(ctx);
  const src=readFileSync(new URL("../games/siving-mon/js/data.js",import.meta.url),"utf8");
  vm.runInContext(src+";this.D={TYPES,TYPE_CHART,MOVES,SPECIES,STARTERS,ENCOUNTERS,TRAINERS,LEAGUE,ITEMS,START_BAG};",ctx);
  const {TYPES,TYPE_CHART,MOVES,SPECIES,STARTERS,ENCOUNTERS,TRAINERS,LEAGUE,ITEMS}=ctx.D;
  for(const [atk,row] of Object.entries(TYPE_CHART)){assert.ok(TYPES[atk],atk);for(const def of Object.keys(row))assert.ok(TYPES[def],`${atk}->${def}`);}
  for(const [id,mv] of Object.entries(MOVES))assert.ok(TYPES[mv.type],`move ${id}`);
  for(const [id,sp] of Object.entries(SPECIES)){
    assert.ok(TYPES[sp.type],`species ${id} type`);
    for(const [lv,mv] of sp.learn)assert.ok(MOVES[mv]&&lv>=1,`species ${id} learns ${mv}`);
    if(sp.evo)assert.ok(SPECIES[sp.evo[1]],`species ${id} evolves to missing ${sp.evo[1]}`);
  }
  for(const id of STARTERS)assert.ok(SPECIES[id]);
  for(const [zone,list] of Object.entries(ENCOUNTERS))for(const [sp,min,max] of list)assert.ok(SPECIES[sp]&&min<=max,`${zone}: ${sp}`);
  for(const [id,tr] of Object.entries(TRAINERS)){
    for(const [sp] of tr.team)assert.ok(SPECIES[sp],`trainer ${id} species ${sp}`);
    for(const item of Object.keys(tr.reward||{}))assert.ok(ITEMS[item],`trainer ${id} item ${item}`);
  }
  for(const id of LEAGUE)assert.ok(TRAINERS[id]);
});
