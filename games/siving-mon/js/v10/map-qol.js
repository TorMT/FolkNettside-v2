// Load generated content-data.js and this module AFTER V9 and before the first getMap().
// Additive; keeps original tile raster and all original doors. No auto-dialog on walk.
const V10_MAP = (()=>{
 const C=V10_CONTENT, key=(x,y)=>x+','+y, ds=[[1,0],[-1,0],[0,1],[0,-1]], points=new Map(), issues=[];
 const get=(m,x,y)=>m.tiles[y]?.[x];
 function free(m,x,y){return !!TILES[get(m,x,y)]?.walk&&!m.objects[key(x,y)]&&!m.crates.some(c=>c.x===x&&c.y===y);}
 function safe(m,x,y){return free(m,x,y)&&!Object.values(m.anchors).some(a=>Math.abs(a.x-x)+Math.abs(a.y-y)<=2)&&!m.facades.some(f=>x>=f.x-1&&x<f.x+f.w+1&&y>=f.y-2&&y<f.y+f.h+1)&&ds.every(([dx,dy])=>free(m,x+dx,y+dy));}
 function canAddSolid(m,x,y,strict=true){const all=ds.map(([dx,dy])=>[x+dx,y+dy]);const neighbors=all.filter(([a,b])=>free(m,a,b));if(neighbors.length<2||(strict&&neighbors.length!==4))return false;const seen=new Set([key(...neighbors[0])]),q=[neighbors[0]];for(let i=0;i<q.length;i++){const [a,b]=q[i];for(const [dx,dy] of ds){const c=a+dx,d=b+dy,k=key(c,d);if((c===x&&d===y)||seen.has(k)||!free(m,c,d))continue;seen.add(k);q.push([c,d]);}}return neighbors.every(p=>seen.has(key(...p)));}
 function path(m,start,end){const open=(x,y)=>x>=156&&x<186&&y>=82&&y<148&&free(m,x,y);if(!open(...start)||!open(...end))return null;const q=[start],prev=new Map([[key(...start),null]]);for(let i=0;i<q.length;i++){const p=q[i];if(key(...p)===key(...end)){const out=[];let k=key(...p);while(k){out.push(k.split(',').map(Number));k=prev.get(k);}return out.reverse();}for(const [dx,dy]of ds){const a=p[0]+dx,b=p[1]+dy,k=key(a,b);if(!prev.has(k)&&open(a,b)){prev.set(k,key(...p));q.push([a,b]);}}}return null;}
 function paintPaths(m){const way=C.map_qol.dragvollPaths.waypoints;for(let i=1;i<way.length;i++){const p=path(m,way[i-1],way[i]);if(!p){issues.push('Path preview skipped (gate or occupied waypoint) '+way[i]);continue;}for(const [x,y] of p){if(!C.terrain_revision?.terraces.some(p=>{const [a,b,w,h]=p.rect;return x>=a-1&&x<=a+w&&y>=b-1&&y<=b+h;})&&!m.marks.has(key(x,y))&&get(m,x,y)==='x')m.mark(x,y,1,1,'road');}}}
 function relocate(m){for(const r of C.map_qol.relocations){const [x,y]=r.selector.pos,[a,b]=r.target,old=m.objects[key(x,y)];if(!old||old.talk!==r.selector.talk||!free(m,a,b)){issues.push('Relocation conflict '+r.selector.talk);continue;}if(!canAddSolid(m,a,b,false)){issues.push('Relocation could block access '+r.selector.talk);continue;}delete m.objects[key(x,y)];old.x=a;old.y=b;m.objects[key(a,b)]=old;}}
 function install(){if(MAP_CACHE.trondheim)throw Error('V10 must register before map cache');(MAP_DEFS.trondheim.after||=[]).push(m=>{
 relocate(m);
 for(const s of C.world_sites){const [x,y]=s.pos;if(!safe(m,x,y)){issues.push('Site conflicts: '+s.id);continue;}
  EVENTS[s.id]=async G=>{await G.scene((G.flag('dragvoll_cleared')&&s.postClear.length?s.postClear:s.dialogue).map(l=>[s.name,l]));if(typeof V10_ON_SITE==='function')await V10_ON_SITE(G,s);};
  const cond=()=>s.region!=='dragvoll'||game.save.medals.length>=8;
  if(s.blocking&&canAddSolid(m,x,y))m.npc(x,y,{talk:s.id,dir:'down',color:'#64748b',walker:s.region==='dragvoll'?'v9_archive':'v9_house',cond});
  else {points.set(key(x,y),s);if(s.blocking)issues.push('Converted solid to nonblocking point: '+s.id);}
 }
 paintPaths(m);
 });}
 // Render nonblocking points as floor markers (or re-used V9 props at tile center); do not use m.thing because it is solid.
 // In interact(), AFTER existing objects, before terrain: if m.id==='trondheim' and pointAt(target) call runEvent(point.id).
 function pointAt(m,x,y){if(m.id!=='trondheim')return null;const s=points.get(key(x,y));return s&&(s.region!=='dragvoll'||game.save.medals.length>=8)?s:null;}
 return {install,pointAt,points,issues,path};
})();
V10_MAP.install();
