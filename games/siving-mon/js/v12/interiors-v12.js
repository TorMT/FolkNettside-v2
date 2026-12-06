// Load after V9/V10/V11 map definitions and render patches, before game.js and before any getMap().
// No geometry overwrite of existing rooms. New furniture is registered only where validated.
const V12 = (() => {
  'use strict';
  const C=V12_CONTENT, profiles=new Map([...C.rooms,...C.houses].map(r=>[r.map,r]));
  const report={applied:[],skipped:[],doors:[]};
  const K=(x,y)=>`${x},${y}`, dirs=[[0,-1],[1,0],[0,1],[-1,0]];
  const inMap=(m,x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h;
  const neighbors=(x,y)=>dirs.map(([dx,dy])=>[x+dx,y+dy]);
  function warn(map,id,reason){report.skipped.push({map,id,reason});console.warn('V12 skip',map,id,reason);}
  function safeCell(m,x,y){return inMap(m,x,y)&&!m.objects[K(x,y)]&&!m.crates.some(c=>c.x===x&&c.y===y)&&!Object.values(m.anchors).some(a=>a.x===x&&a.y===y)&&!m.decks?.has(K(x,y))&&!m.marks?.has(K(x,y));}
  function blockSet(m){return new Set([...Object.keys(m.objects).filter(k=>!['warp','event','deco','plate'].includes(m.objects[k].type)),...m.crates.map(c=>K(c.x,c.y))]);}
  function reach(m,start,blocked,abilities){const ok=(x,y)=>{const t=TILES[m.tiles[y]?.[x]];return inMap(m,x,y)&&!!t&&(t.walk||t.field&&abilities.has(t.field))&&!blocked.has(K(x,y));};if(!ok(...start))return new Set();const q=[start],seen=new Set([K(...start)]);for(let i=0;i<q.length;i++)for(const p of neighbors(...q[i])){const k=K(...p);if(ok(...p)&&!seen.has(k)){seen.add(k);q.push(p);}}return seen;}
  // All field combinations, not just all gates open. Conservative object blocking; no movement through a story NPC.
  function scenarios(m){const fields=[...new Set(m.tiles.flat().map(c=>TILES[c]?.field).filter(Boolean))];if(fields.length>8)return null;return Array.from({length:2**fields.length},(_,i)=>new Set(fields.filter((_,j)=>i&(1<<j))));}
  function canBlock(m,p){const cases=scenarios(m);if(!cases)return false;const base=blockSet(m),next=new Set([...base,K(...p)]),starts=Object.values(m.anchors).map(a=>[a.x,a.y]);if(!starts.length)return false;
    for(const fs of cases)for(const start of starts){const a=reach(m,start,base,fs),b=reach(m,start,next,fs);for(const k of a)if(k!==K(...p)&&!b.has(k))return false;
      for(const o of Object.values(m.objects)){const adj=neighbors(o.x,o.y);if(adj.some(z=>a.has(K(...z)))&&!adj.some(z=>b.has(K(...z))))return false;}}
    return true;
  }
  function dress(m,r){if(m.v12)return;const applied=new Map(),skins=new Map();m.v12={theme:r.theme,renderFloorChars:r.renderFloorChars||['f'],pieces:applied,skins,newSolid:new Set()};
    if(m.w!==r.size[0]||m.h!==r.size[1]){warn(m.id,r.map,'map size changed; theme only; remap placements explicitly');return;}
    const protect=new Set(r.protected.map(p=>K(...p)));
    for(const o of r.placements){const [x,y]=o.pos,k=K(x,y);if(protect.has(k)||!safeCell(m,x,y)||m.tiles[y][x]!==o.expectedTile){warn(m.id,o.id,'occupied, reserved or changed tile');continue;}
      if(o.mode==='solid'){if(!canBlock(m,o.pos)){warn(m.id,o.id,'would narrow/sever a reachable path');continue;}m.set(x,y,'k');m.v12.newSolid.add(k);}
      if(o.dialogue&&o.mode!=='decal'){m.thing(x,y,{talk:o.id,v12Asset:o.asset,color:'#87959c'});}
      applied.set(k,o);report.applied.push({map:m.id,id:o.id});
    }
    for(const s of r.objectSkins||[]){const k=K(...s.pos),o=m.objects[k];if(o?.type==='thing'&&o.talk===s.expectedTalk)skins.set(k,s);else warn(m.id,s.expectedTalk,'original thing changed; visual skin not applied');}
  }
  function addHouse(r){if(MAP_DEFS[r.map])throw Error('V12 map collision '+r.map);defineMap(r.map,{name:r.name,w:r.size[0],h:r.size[1],region:r.region,base:'#',noWild:true,build(m){m.tiles=r.baselineTiles.map(row=>[...row]);m.anchor('entry',...r.entry);m.warp(...r.exit,{to:'trondheim',at:r.map+'_return',dir:'down'});m.npc(...r.npcPos,{talk:r.map+'_resident',walker:r.walker,dir:'down',color:'#64748b'});dress(m,r);}});
    EVENTS[r.map+'_resident']=G=>G.scene(r.npcDialogue.map(l=>[r.resident,l]));
  }
  function attach(m,r){const d=r.door;const matches=Object.values(m.objects).filter(o=>o.type==='warp'&&o.event===d.expectedEvent);if(matches.length!==1){warn(m.id,r.map,'expected knock door not uniquely present; keep existing door');return;}
    const o=matches[0],x=o.x,y=o.y,rx=x,ry=y+1;
    if(o.to||!m.facades.some(f=>x===f.x+Math.floor(f.w/2)&&y===f.y+f.h-1)||!safeCell(m,rx,ry)||!TILES[m.tiles[ry][rx]]?.walk||m.tiles[ry][rx]==='h'){warn(m.id,r.map,'door/facade or ground-level return tile conflict');return;}
    if(m.anchors[r.map+'_return']){warn(m.id,r.map,'duplicate return anchor');return;}
    m.anchor(r.map+'_return',rx,ry);
    // Preserve original conditions, key and direction, but replace only the explicitly matched banke event.
    const oldCond=o.cond;const next={...o,to:r.map,at:'entry',dir:'up',v12Door:true,cond:S=>(game.save?.medals?.length||0)>=d.minMedals&&(!oldCond||oldCond(S)),locked:`Døra er stengt. Kom tilbake etter ${d.minMedals} fagprøver.`};delete next.event;delete next.x;delete next.y;
    m.warp(x,y,next);report.doors.push({map:r.map,door:[x,y],returnPos:[rx,ry]});
  }
  function install(){if(Object.keys(MAP_CACHE).length)throw Error('V12 must load before first getMap; install after all map definitions');for(const r of profiles.values())for(const p of r.placements)if(p.dialogue){if(EVENTS[p.id])throw Error('V12 event collision '+p.id);EVENTS[p.id]=G=>G.say(p.dialogue);}
    for(const r of C.rooms){const d=MAP_DEFS[r.map];if(!d){warn(r.map,r.map,'map missing; install V9 first');continue;}(d.after||=[]).push(m=>dress(m,r));}
    for(const r of C.houses)addHouse(r);(MAP_DEFS.trondheim.after||=[]).push(m=>{for(const r of C.houses)attach(m,r);});
    // Only presentation: do not allow walking through locked doors.
    const oldVisible=visible;visible=function(m,o){return o.v12Door?true:oldVisible(m,o);};
  }
  // Call after loading save, after map construction. Only newly occupied tile is relocated.
  function relocateSave(save){if(!save||!MAP_DEFS[save.map])return false;const m=getMap(save.map);if(!m.v12?.newSolid.has(K(save.x,save.y)))return false;const a=m.anchors.entry;if(!a||!TILES[m.tiles[a.y]?.[a.x]]?.walk||blockSet(m).has(K(a.x,a.y)))throw Error('V12: no safe entry for saved tile migration');save.x=a.x;save.y=a.y;save.lvl=m.tiles[a.y][a.x]==='h'?1:0;return true;}
  return {install,report,relocateSave,canBlock,reach};
})();
V12.install();
