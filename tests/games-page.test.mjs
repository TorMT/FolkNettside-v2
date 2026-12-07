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

const GAME_FILES=["data/pack.js","data/campaign.js","rules.js","data/items.js","data/trainers.js","data/dialogue.js","data/sprites.js","world.js","data/maps.js","data/gym-master.js","data/gym-maps.js","data/long-routes.js","data/world-dress.js","data/story.js","data/gym-puzzles.js","data/gym-unique.js","camper.js"];
function loadGame(files=GAME_FILES){
  return import("node:vm").then(vm=>{
    const ctx={performance:{now:()=>0},game:{save:{medals:[],flags:{},party:[],bag:{},beaten:[]}}};vm.createContext(ctx);
    for(const f of files)vm.runInContext(readFileSync(new URL(`../games/siving-mon/js/${f}`,import.meta.url),"utf8"),ctx,{filename:f});
    return {ctx,run:code=>vm.runInContext(code,ctx)};
  });
}

test("Siving-Mon uses the asset pack's V4 rules: 139 species, 12 types, four legal moves at every level",async()=>{
  const {run}=await loadGame();
  const r=run(`(()=>{const bad=[];
    for(const s of Object.values(SPECIES)){
      if(!s.types.every(t=>TYPES[t])) bad.push('type '+s.name);
      if(s.evo&&!SPECIES[s.evo[1]]) bad.push('evo '+s.name);
      if(s.ability&&!ABILITIES[s.ability]) bad.push('ability '+s.name);
      for(const [,id] of s.learn) if(!MOVES[id]) bad.push('learn '+s.name+' '+id);
      for(const L of [1,5,20,50,100]){const mv=RULES.chooseMoves(s,L,MOVES); if(mv.length!==4||new Set(mv).size!==4) bad.push('moves '+s.name+' L'+L);}
    }
    for(const [k,f] of Object.entries(FIELD)){ if(!MOVES[f.moveId]) bad.push('field move '+k); if(!ITEMS[f.manualId]) bad.push('manual '+k); if(!TRAINERS[f.badge]||!TRAINERS[f.badge].medal) bad.push('badge '+k); }
    for(const n of STARTERS) if(!ID[n]) bad.push('starter '+n);
    return {n:Object.keys(SPECIES).length,types:TYPE_ORDER.length,fields:Object.keys(FIELD).length,bad};})()`);
  assert.equal(r.n,139); assert.equal(r.types,12); assert.equal(r.fields,10);
  assert.deepEqual([...r.bad],[]);
});

test("Siving-Mon content only references defined species, moves, items, trainers, events and anchors",async()=>{
  const {run}=await loadGame();
  const bad=run(`(()=>{const bad=[];
    for(const [id,t] of Object.entries(TRAINERS)){for(const [n,,,mv] of t.team){ if(n!=='@rival'&&!ID[n]) bad.push('trener '+id+': '+n); for(const m of mv||[]) if(!MOVES[m]) bad.push('angrep '+id+': '+m); }
      for(const k of Object.keys(t.reward||{})) if(!ITEMS[k]) bad.push('belønning '+k); if(t.talk&&!EVENTS[t.talk]) bad.push('talk '+t.talk);}
    for(const [z,l] of Object.entries(ENCOUNTERS)) for(const e of l) if(!ID[e[0]]) bad.push('sone '+z+': '+e[0]);
    for(const b of BEDRIFTSLIGA) for(const [n] of b.team) if(!ID[n]) bad.push('bedriftsliga '+n);
    for(const k of Object.values(SHOPS).flat()) if(!ITEMS[k]) bad.push('butikkvare '+k);
    for(const id of Object.keys(MAP_DEFS)){ const m=getMap(id);
      if(m.onEnter&&!EVENTS[m.onEnter]) bad.push('onEnter '+id);
      for(const z of m.zones) if(z.table&&!ENCOUNTERS[z.table]) bad.push('zone '+z.table);
      for(const o of Object.values(m.objects)){
        if(typeof o.talk==='string'&&!EVENTS[o.talk]&&!D[o.talk]) bad.push('talk '+id+' '+o.talk);
        if(o.event&&!EVENTS[o.event]) bad.push('event '+id+' '+o.event);
        if(o.type==='event'&&!EVENTS[o.id]) bad.push('hendelse '+id+' '+o.id);
        if(o.trainer&&!TRAINERS[o.trainer]) bad.push('trener '+id+' '+o.trainer);
        if(o.to&&(!MAP_DEFS[o.to]||(o.at&&!getMap(o.to).anchors[o.at]))) bad.push('dør '+id+' → '+o.to+'.'+o.at);
        if((o.type==='item'||o.type==='slot')&&o.item&&!ITEMS[o.item]) bad.push('gjenstand '+o.item);
        if(o.shop&&!SHOPS[o.shop]) bad.push('butikk '+o.shop);
      }
      for(const [k,a] of Object.entries(m.anchors)){ const ob=m.objects[a.x+','+a.y]; if(ob&&['npc','sign','thing','item','switch','node'].includes(ob.type)) bad.push('anker sperret '+id+'.'+k); }
    }
    for(const [k,b] of Object.entries(BUS_STOPS)) if(!getMap(b.map).anchors[b.at]) bad.push('buss '+k);
    return bad;})()`);
  assert.deepEqual([...bad],[]);
});

test("Siving-Mon dialogue follows the bible format: valid lines, known tokens, short text boxes",async()=>{
  const {run}=await loadGame();
  const bad=run(`(()=>{const bad=[];
    const isLine=x=>typeof x==='string'||(Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&typeof x[1]==='string');
    const chk=(w,list)=>{ if(list==null) return; if(typeof list==='string') list=[list]; if(!Array.isArray(list)) return bad.push('ikke liste '+w);
      if(!list.every(isLine)) for(const v of list){ const vv=isLine(v)?[v]:v; if(!Array.isArray(vv)||!vv.every(isLine)) bad.push('format '+w); }
      for(const l of list.flat(2)) if(typeof l==='string'&&l.length>200) bad.push('for lang '+w); };
    for(const [id,d] of Object.entries(D)) for(const [k,v] of Object.entries(d)) chk('D.'+id+'.'+k,v);
    for(const [id,sc] of Object.entries(SCENES)) { if(Array.isArray(sc)) chk(id,sc); else for(const [k,v] of Object.entries(sc)) chk(id+'.'+k,v); }
    for(const e of RANDOM_EVENTS) { chk(e.id,e.lines); if(!e.regions.length) bad.push('region '+e.id); }
    const toks=new Set(['player','starter','rival','mon','badges','credits','price','grade','trainer','fieldMove']);
    for(const m of JSON.stringify([D,SCENES,RANDOM_EVENTS,SYS,RAPIDO_LINES,SIT_LINES,LEGEND_TEXT]).matchAll(/\\{(\\w+)\\}/g)) if(!toks.has(m[1])) bad.push('token '+m[1]);
    for(const id of Object.keys(TRAINERS)) if(!D[TRAINERS[id].dlg||id]&&id!=='eksamen') bad.push('mangler dialog '+id);
    return bad;})()`);
  assert.deepEqual([...bad],[]);
});

test("Siving-Mon field manuals: a compatible species can be caught before every obstacle",async()=>{
  const {run}=await loadGame();
  // sone som kan nås før feltangrepet trengs (pakken: ikke legg eneste kompatible art bak sperren den åpner)
  const before={seile:"havna",etsing:"hc",moment:"smorekoppen",motorsag:"smorekoppen",lys:"omega",induksjon:"omega",sprenge:"berg",konstruksjon:"aarhonen",gravitasjon:"nabla",overstyring:"abakus"};
  for(const [fm,zone] of Object.entries(before)){
    const ok=run(`ENCOUNTERS[${JSON.stringify(zone)}].some(e=>FIELD[${JSON.stringify(fm)}].compatibleSpecies.includes(ID[e[0]]))`);
    assert.ok(ok,`${fm} mangler kompatibel art i ${zone}`);
  }
  // Hav-arter også på Tyholt, så Fremdrift ikke låses uansett starter
  assert.ok(run(`ENCOUNTERS.tyholt.some(e=>FIELD.seile.compatibleSpecies.includes(ID[e[0]]))`));
});

test("Siving-Mon story is completable step by step and nothing is reachable too early",async()=>{
  const {run}=await loadGame();
  const out=run(`(()=>{
    let solved=false;
    const solve=()=>{ const ms=id=>(WORLD_STATE.maps[id] ||= {sw:{},slots:{},crates:{},seq:{},cleared:{}});
      for(let b=0;b<3;b++){ for(let n=1;n<=3;n++) ms('havbasseng').seq['lvl'+b+'_'+n]=0; for(const v of ['v3','v0','v2']) ms('hc_lab').sw['b'+b+v]=true; Object.assign(ms('smor_gym').seq,{['axle'+b+'_0']:12,['axle'+b+'_1']:24,['axle'+b+'_2']:12*GYM_GEARS[b].ratio}); ms('aar_gym').seq['truss:ok'+b]=1; } Object.assign(ms('omega_gym').sw,{A:true,B:true,C:true});
      for(const id of ['smor_gym','aar_gym']) for(const o of Object.values(getMap(id).objects)) if(o.type==='slot') ms(id).slots[o.x+','+o.y]=true;
      for(const id of ['berg_gym','sluppen',...Object.keys(GYM_MASTER)]){ const m=getMap(id); const plates=Object.values(m.objects).filter(o=>o.type==='plate'); m.crates.forEach((c,i)=>{ if(plates[i]) ms(id).crates[c.id]=plates[i].x+','+plates[i].y; }); }
      for(const id of Object.keys(GYM_UNIQUE)) for(const c of getMap(id).crates) if(c.beam) ms(id).crates[c.id]='-99,-99';
      ms('abakus_gym').seq['dbg:done']=true; ms('serverrom').seq['srv:done']=true; };
    function reach(flags, medals, abil){
      game.save.flags=flags; game.save.medals=medals; game.save.beaten=Object.keys(flags).filter(k=>k.startsWith('beaten_')).map(k=>k.slice(7));
      WORLD_STATE.flags=flags; WORLD_STATE.maps={}; WORLD_STATE.abilities=new Set(abil); WORLD_STATE.beaten=new Set(game.save.beaten); if(solved) solve();
      // Spaker med «toggle» (f.eks. tyngdekraften i Realfagbygget) er en del av tilstanden: søket kan snu dem underveis
      const seen=new Set(), q=[['hybel',3,3,0]], objs=new Set();
      const ok=(m,x,y)=>{ if(x<0||y<0||x>=m.w||y>=m.h) return false; const o=objAt(m,x,y); if(solved&&o&&o.uniq&&!o.uqLever&&!['boiler'].includes(o.uniq)) return true;   // unike mesterhaller: egne løsere (tests/siving-mon-unique.test.mjs + nettleser) if(o&&objSolid(m,o)) return false;
        const t=TILES[m.tiles[y][x]]; if(t&&t.field) return WORLD_STATE.abilities.has(t.field); return walkable(m,x,y); };
      while(q.length){ const [id,x,y,tg]=q.pop(), k=id+':'+x+','+y+':'+tg; if(seen.has(k)) continue; seen.add(k);
        const m=getMap(id), togs=[...new Set(Object.values(m.objects).filter(t=>t.toggle).map(t=>t.toggle))]; togs.forEach((t,i)=>{ (WORLD_STATE.maps[id] ||= {sw:{},slots:{},crates:{},seq:{},cleared:{}}).sw[t]=!!(tg>>i&1); });
        const o=objAt(m,x,y);
        if(o&&o.type==='warp'&&o.to&&!(o.cond&&!o.cond(stateHelpers(m)))&&!(getMap(o.to).needsLight&&!WORLD_STATE.abilities.has('lys'))){ const a=getMap(o.to).anchors[o.at]; q.push([o.to,a.x,a.y,0]); }
        if(o&&o.type==='portal'){ const p=Object.values(m.objects).find(p=>p.type==='portal'&&p.pair===o.pair&&p!==o); if(p) q.push([id,p.x,ok(m,p.x,p.y+1)?p.y+1:p.y-1,tg]); }
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx,ny=y+dy, ob=objAt(m,nx,ny); if(ob) objs.add(ob.talk||ob.trainer||ob.event||ob.item); if(ob&&ob.toggle) q.push([id,x,y,tg^(1<<togs.indexOf(ob.toggle))]); if(ok(m,nx,ny)) q.push([id,nx,ny,tg]); }
      }
      return objs;
    }
    const F={barsling_complete:1}, M=[], A=[], miss=[], early=[];
    const step=(label,targets,notYet=[])=>{ const r=reach(F,M,A); for(const t of targets) if(!r.has(t)) miss.push(label+': '+t); for(const t of notYet) if(r.has(t)) early.push(label+': '+t); };
    const gym=(n,f)=>{ M.push('gym'+n); A.push(f); };
    step('start',['professor','hybel_kalender']);
    Object.assign(F,{starter_chosen:1,mh_quest_started:1}); step('Mannhullet',['mh_assistent','modellskip','agent_man'],['hc_labsjef']);
    Object.assign(F,{mh_quest_done:1}); solved=true; step('Havbasseng',['gym1']);
    gym(1,'seile'); step('Fremdrift',['hc_labsjef','samf_trade','laven_leder','med_student'],['regulator']);
    Object.assign(F,{hc_quest_started:1,hc_r1:1,hc_r2:1,hc_r3:1,hc_reagens_3:1,hc_quest_done:1}); step('HC',['hc_forsterker','gym2']);
    gym(2,'etsing'); step('Etsing',['regulator','reservedel'],['om_kontroll']);
    Object.assign(F,{sm_started:1,sm_regulator:1,sm_quest_done:1}); step('Smørekoppen',['tegninger','gym3']);
    gym(3,'moment'); A.push('motorsag'); step('Moment',['om_kontroll','trafo1','trafo2','trafo3'],['savnet1']);
    Object.assign(F,{om_started:1,om_trafo_3:1,om_quest_done:1}); step('Omega',['gym4']);
    gym(4,'induksjon'); A.push('lys'); step('Induksjon',['savnet1','savnet2','savnet3','admin_berg'],['aar_bygg']);
    Object.assign(F,{be_quest_done:1}); step('Berg',['gym5']);
    gym(5,'sprenge'); step('Boring',['aar_bygg'],['nabla_forsker']);
    Object.assign(F,{aar_quest_started:1,aar_m1:1,aar_m2:1,aar_m3:1,aar_bridge:1}); step('Aarhønen',['gym6']);
    gym(6,'konstruksjon'); step('Konstruksjon',['nabla_forsker','nabla_lab1','nabla_lab2','nabla_lab3'],['abak_nettverk']);
    Object.assign(F,{na_quest_done:1}); step('Nabla',['gym7']);
    gym(7,'gravitasjon'); step('Gravitasjon',['abak_nettverk','serverlogg','agent_ab','tarn_maaling'],['base_hjelper']);
    Object.assign(F,{ab_quest_done:1}); step('Abakus',['gym8']);
    gym(8,'overstyring'); step('Overstyring',['base_hjelper','base_energikilde','admin_base','dragvoll_hjelper'],['str_merch']);
    Object.assign(F,{beaten_admin_base:1}); step('Kontrollrommet',['leder']);
    Object.assign(F,{dragvoll_cleared:1}); step('Stripa',['str_merch','rival_stripa'],['liga_e1']);
    Object.assign(F,{beaten_rival_stripa:1,liga_1:1,liga_2:1,liga_3:1,liga_4:1}); step('Ligaen',['liga_e1','liga_rektor']);
    Object.assign(F,{league_cleared:1}); step('Postgame',['postgame_hoved','bergkongen','eksistensia','kjerne0','krypt_boss','munk_boss']);
    return {miss,early};
  })()`);
  assert.deepEqual([...out.miss],[]);
  assert.deepEqual([...out.early],[]);
});

test("Siving-Mon sprites: every mapped trainer exists and every image file is present and small",async()=>{
  const {run}=await loadGame();
  const r=run(`({ids:Object.keys(TRAINER_SPRITE).filter(id=>!TRAINERS[id]), files:[...new Set([...Object.values(TRAINER_SPRITE),...SPRITE_PREFIX.flatMap(p=>p[1]),'trenere/helbredelse_01.png'])], gyms:['gym1','gym2','gym3','gym4','gym5','gym6','gym7','gym8','eksamen'].filter(id=>!trainerSprite(id))})`);
  assert.deepEqual([...r.ids],[]);
  assert.deepEqual([...r.gyms],[]);
  for(const f of r.files){
    const url=new URL(`../games/siving-mon/img/${f}`,import.meta.url);
    assert.ok(existsSync(url),f);
    assert.ok(readFileSync(url).length<60_000,`${f} er for stor`);
  }
});

test("Siving-Mon V6: hold items hook into the pack rules (KOK, damage, survival, regen) and all V6 assets exist",async()=>{
  const {run,ctx}=await loadGame([...GAME_FILES,"data/v6.js"]);
  Object.assign(ctx,{addEventListener(){},document:{addEventListener(){},hidden:false},localStorage:{getItem:()=>null,setItem(){}}});
  const vm=await import("node:vm");
  vm.runInContext(readFileSync(new URL("../games/siving-mon/js/extras.js",import.meta.url),"utf8"),ctx,{filename:"extras.js"});
  const r=JSON.parse(run(`(()=>{
    const mk=(name,lv,item)=>{const c=RULES.createCombatant(SPECIES[ID[name]],lv,[MOVES.sprut],ABILITIES,{uid:'t'+name});c.heldItem=item;return c;};
    const slow=mk('Bølgis',5,'kok'), fast=mk('Glimmanet',60,null), tackle={...MOVES.sprut,priority:0}, quick={...MOVES.sprut,priority:1};
    const kokFirst=RULES.turnOrder(slow,tackle,fast,tackle,()=>0.9)[0]===0, prioBeatsKok=RULES.turnOrder(slow,tackle,fast,quick,()=>0.9)[0]===1;
    const a=mk('Bølgis',40,null), b=mk('Propello',40,null), k=mk('Bølgis',40,'kok');
    const plain=RULES.damage(a,b,MOVES.sprut,TYPE_CHART,()=>0.5).amount, withKok=RULES.damage(k,b,MOVES.sprut,TYPE_CHART,()=>0.5).amount;
    const tank=mk('Propello',5,'studentflaks'), big=mk('Glimmanet',90,null);
    const ev=RULES.executeMove(big,tank,{...MOVES.sprut,acc:100,power:250},TYPE_CHART,()=>0.99);
    const regen=mk('Bølgis',30,'kaffetermos'); regen.hp=10; const heal=RULES.endTurn(regen)[0].item;
    const files=[...Object.values(HELD_ITEMS).map(h=>h.icon),...Object.values(SKINS).map(s=>s.sprite),...Object.values(AUDIO).flatMap(o=>Object.values(o)),
      ...Object.keys(SPECIES).flatMap(id=>['assets/v6/shiny/front/'+id+'.png','assets/v6/shiny/back/'+id+'.png'])];
    return JSON.stringify({kokFirst,prioBeatsKok,plain,withKok,survived:tank.hp,consumed:tank.heldItem,heal,files,hidden:Object.values(HIDDEN_ABILITIES).every(k=>ABILITIES[k]),
      ach:Object.keys(ACHIEVEMENTS).length,skins:Object.keys(SKINS).length,noClash:Object.keys(HELD_ITEMS).filter(k=>k in ITEMS)});
  })()`));
  assert.ok(r.kokFirst,"KOK goes first within the same priority");
  assert.ok(r.prioBeatsKok,"a higher-priority move still beats KOK");
  assert.ok(r.withKok<r.plain&&r.withKok>=Math.floor(r.plain*0.92)-1,`KOK lowers damage by 8 % (${r.plain} → ${r.withKok})`);
  assert.equal(r.survived,1); assert.equal(r.consumed,null);
  assert.ok(r.heal>=1);
  assert.ok(r.hidden); assert.equal(r.ach,17); assert.equal(r.skins,22);
  for(const f of r.files)assert.ok(existsSync(new URL(`../games/siving-mon/${f}`,import.meta.url)),`missing ${f}`);
});

test("Siving-Mon direct battles: the shared seed gives both players the same random sequence",async()=>{
  const {run,ctx}=await loadGame([...GAME_FILES,"data/v6.js"]);
  Object.assign(ctx,{addEventListener(){},document:{addEventListener(){},hidden:false,querySelector:()=>null,querySelectorAll:()=>[]},localStorage:{getItem:()=>null,setItem(){}}});
  const vm=await import("node:vm");
  for(const f of ["extras.js","net.js"])vm.runInContext(readFileSync(new URL(`../games/siving-mon/js/${f}`,import.meta.url),"utf8"),ctx,{filename:f});
  const r=JSON.parse(run(`(()=>{const a=seededRng(123456),b=seededRng(123456),c=seededRng(7);const A=[],B=[],C=[];for(let i=0;i<50;i++){A.push(a());B.push(b());C.push(c());}
    return JSON.stringify({same:A.every((v,i)=>v===B[i]),differs:A.some((v,i)=>v!==C[i]),range:A.every(v=>v>=0&&v<1)});})()`));
  assert.ok(r.same); assert.ok(r.differs); assert.ok(r.range);
  const php=readFileSync(new URL("../server/ntnu-v2-api/sivingmon.php",import.meta.url),"utf8");
  for(const a of ["ping","duel_challenge","duel_respond","duel_state","duel_move","duel_result","duel_claim","duel_forfeit","duels_recent"])assert.match(php,new RegExp(`case '${a}'`));
  assert.match(php,/Valg vises først når begge har valgt/);
});

test("Siving-Mon V7 and creative add-on: followers cover every species, flavour texts name real species, friendship bonus only on STAB",async()=>{
  const {run,ctx}=await loadGame([...GAME_FILES,"data/v6.js","data/v7.js"]);
  Object.assign(ctx,{addEventListener(){},document:{addEventListener(){},hidden:false},localStorage:{getItem:()=>null,setItem(){}}});
  const vm=await import("node:vm");
  vm.runInContext(readFileSync(new URL("../games/siving-mon/js/extras.js",import.meta.url),"utf8"),ctx,{filename:"extras.js"});
  const r=JSON.parse(run(`(()=>{
    const names=new Set(Object.values(SPECIES).map(s=>s.name));
    const mk=boost=>{const c=RULES.createCombatant(SPECIES[ID['Bølgis']],40,[MOVES.sprut],ABILITIES,{uid:'f'});c.friendBoost=boost;return c;};
    const d=RULES.createCombatant(SPECIES[ID['Propello']],40,[],ABILITIES,{uid:'g'});
    const stab=MOVES.sprut.type==='HAV', base=RULES.damage(mk(0),d,MOVES.sprut,TYPE_CHART,()=>0.5).amount, best=RULES.damage(mk(0.1),d,MOVES.sprut,TYPE_CHART,()=>0.5).amount;
    const off=Object.entries(MOVES).find(([,m])=>m.power&&m.type!=='HAV'&&m.category==='physical')[1];
    const offA=RULES.damage(mk(0),d,off,TYPE_CHART,()=>0.5).amount, offB=RULES.damage(mk(0.1),d,off,TYPE_CHART,()=>0.5).amount;
    return JSON.stringify({missingFollowers:Object.keys(SPECIES).filter(id=>!FOLLOWERS.species[id]),badFlavor:Object.keys(DEX_FLAVOR).filter(n=>!names.has(n)),
      stab,base,best,offA,offB,tiers:FRIENDSHIP.tiers.at(-1).boost,events:CREATIVE_EVENTS.length,lines:CREATIVE_EVENTS.every(e=>e.lines.length&&e.regions.length)});
  })()`));
  assert.deepEqual(r.missingFollowers,[]); assert.deepEqual(r.badFlavor,[]);
  assert.ok(r.stab); assert.ok(r.best>r.base&&r.best<=Math.ceil(r.base*1.1)+1,`STAB move gets up to 10 % (${r.base} → ${r.best})`);
  assert.equal(r.offA,r.offB,"no friendship bonus without STAB");
  assert.equal(r.tiers,0.1); assert.ok(r.events>20); assert.ok(r.lines);
  for(const f of ["followers.png","followers_shiny.png"])assert.ok(existsSync(new URL(`../games/siving-mon/assets/v7/${f}`,import.meta.url)));
});

test("Siving-Mon world v2: stretched overworld with routes, town paths and safe decorations",async()=>{
  const {run}=await loadGame();
  const r=JSON.parse(run(`(()=>{const m=getMap(OW);
    const deco=Object.values(m.objects).filter(o=>o.type==='deco'&&o.auto);
    // Pynt som sperrer, skal ha åtte gåbare naboer (kan aldri stenge en vei)
    const bad=deco.filter(o=>{for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const ch=m.tiles[o.y+j]?.[o.x+i];if(!TILES[ch]?.walk&&ch!=='~')return true;if(m.objects[(o.x+i)+','+(o.y+j)])return true;}return false;});
    const routes=OW_REGIONS.filter(r=>r[0].startsWith('rute_'));
    const signs=routes.filter(r=>Object.values(m.objects).some(o=>o.type==='sign'&&o.x>=r[1]&&o.x<r[1]+r[3]&&o.y>=r[2]&&o.y<r[2]+r[4]));
    const creative=Object.values(m.objects).filter(o=>o.type==='npc'&&String(o.trainer).startsWith('creative_')).length;
    return JSON.stringify({w:m.w,h:m.h,deco:deco.length,bad:bad.length,routes:routes.length,signs:signs.length,creative,
      moved:stretchPoint(MAP_DEFS[OW],72,22),tiles:{q:m.tiles.flat().filter(c=>c==='q').length,g:m.tiles.flat().filter(c=>c==='g').length}});})()`));
  assert.ok(r.w>124&&r.h>100,"the overworld is larger than the original grid");
  assert.ok(r.routes>=8,`at least 8 routes (${r.routes})`); assert.equal(r.signs,r.routes);
  assert.ok(r.deco>40); assert.equal(r.bad,0);
  assert.ok(r.creative>=12,`creative trainers placed (${r.creative})`);
  assert.ok(r.tiles.q>500&&r.tiles.g>1000);
  assert.deepEqual(r.moved,[118,22]);
  // Lagringer fra verden v2 flyttes riktig: v2-koordinat tilbake til originalen og ut igjen med de nye sømmene
  const mig=JSON.parse(run(`JSON.stringify([unstretch(STRETCH_V2.x,71+18),unstretch(STRETCH_V2.y,38+8),unstretch(STRETCH_V2.x,25),stretchPoint(MAP_DEFS[OW],71,38)])`));
  assert.deepEqual(mig.slice(0,3),[71,38,20]); assert.deepEqual(mig[3],[117,46]);   // 72 + 8 + 8 (sømmer ved 19 og 20) + 8 (41) + 10 (44) + 6 (46) + 6 (66)
});

test("Siving-Mon prøvegåter: slusene, ventilene, tannhjulene og fagverket stopper feil og åpner ved riktig løsning",async()=>{
  const {run}=await loadGame();
  const out=run(`(async()=>{
    const fresh=id=>(WORLD_STATE.maps[id]={sw:{},slots:{},crates:{},seq:{},cleared:{}});
    const said=[]; const G={say:async t=>said.push(t),yes:async()=>true,scene:async()=>{},choose:async()=>0,battle:async()=>'win'};
    const objs=(id,f)=>Object.values(getMap(id).objects).filter(f), shut=(id,f=o=>o.type==='gate')=>objs(id,f).map(o=>objSolid(getMap(id),o));
    const r={};
    // Hav, blokk 1 (3 sluser 3/2/4): spak 1 er blokkert i starten, løsningen 2,1,2,1,3,2,3 tømmer alt
    fresh('havbasseng'); const lev=n=>objs('havbasseng',o=>o.talk==='basseng_spak'&&o.sys===1&&o.n===n)[0];
    r.havStart=shut('havbasseng',o=>o.type==='gate'&&o.sys===1); await EVENTS.basseng_spak(G,lev(1)); r.havBlocked=said.some(t=>/rikker seg ikke/.test(t));
    for(const n of [2,1,2,1,3,2,3]) await EVENTS.basseng_spak(G,lev(n)); r.hav=shut('havbasseng',o=>o.type==='gate'&&o.sys===1);
    // HC, blokk 3: syre uten lufting gir nødstopp; D, A, C åpner døra
    fresh('hc_lab'); const v=g=>objs('hc_lab',o=>o.blk===2&&o.group===g)[0];
    await EVENTS.hc_ventil(G,v('v0')); r.hcStop=said.some(t=>/NØDSTOPP/.test(t));
    for(const g of ['v3','v0','v2']) await EVENTS.hc_ventil(G,v(g)); r.hc=shut('hc_lab',o=>o.type==='gate'&&o.reactor===2);
    // Stål, blokk 3 (4:1): 36-24-48 er feil, 12-24-48 åpner
    fresh('smor_gym'); const ms=WORLD_STATE.maps.smor_gym.seq; Object.assign(ms,{axle2_0:36,axle2_1:24,axle2_2:48});
    const smorGate=()=>shut('smor_gym').filter((_, i)=>i===2); r.smorWrong=smorGate(); ms.axle2_0=12; r.smor=smorGate();
    // Tre, blokk 1: like diagonaler stopper vogna, vekslende åpner bommen
    fresh('aar_gym'); const L=objs('aar_gym',o=>o.talk==='aar_lasttest'&&o.blk===0)[0], y=objs('aar_gym',o=>o.truss&&o.x===L.xs[0])[0].y;
    for(const x of L.xs) WORLD_STATE.maps.aar_gym.slots[x+','+y]=true;
    await EVENTS.aar_lasttest(G,L); r.aarWrong=WORLD_STATE.maps.aar_gym.seq['truss:ok0']||0; await EVENTS.aar_vend(G,{x:L.xs[1],y,blk:0}); await EVENTS.aar_lasttest(G,L); r.aar=WORLD_STATE.maps.aar_gym.seq['truss:ok0']||0;
    return JSON.stringify(r);
  })()`);
  const r=JSON.parse(await out);
  assert.deepEqual(r.havStart,[true,true,true]); assert.equal(r.havBlocked,true); assert.deepEqual(r.hav,[false,false,false]);
  assert.equal(r.hcStop,true); assert.deepEqual(r.hc,[false]);
  assert.deepEqual(r.smorWrong,[true]); assert.deepEqual(r.smor,[false]);
  assert.equal(r.aarWrong,0); assert.equal(r.aar,1);
});
