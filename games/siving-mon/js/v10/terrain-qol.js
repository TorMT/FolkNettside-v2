// Load AFTER V10 map-qol and before first getMap. Register ONLY after save migration is wired.
// No gate carving, coordinate stretching, or implicit building moves.
const V10_TERRAIN = (()=>{
 const C=V10_CONTENT.terrain_revision, ds=[[1,0],[-1,0],[0,1],[0,-1]], key=(x,y)=>`${x},${y}`;
 const inside=(x,y,[a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h;
 const flat=new Set(['.',':','q','g','_','s','x']);
 const issues=[], applied=[];
 function reserved(m,x,y){
  return !!m.objects[key(x,y)] || m.crates.some(c=>c.x===x&&c.y===y) || m.decks.has(key(x,y)) || m.marks.has(key(x,y)) ||
    m.over.some(f=>inside(x,y,[f.x,f.y,f.w,f.h])) || m.facades.some(f=>inside(x,y,[f.x-1,f.y-2,f.w+2,f.h+3])) ||
    Object.values(m.anchors).some(a=>Math.abs(a.x-x)+Math.abs(a.y-y)<=2) ||
    V10_CONTENT.world_sites.some(s=>s.pos[0]===x&&s.pos[1]===y) ||
    V10_MAP.points.has(key(x,y)) || inside(x,y,[156,12,7,6]);
 }
 // Require completely empty flat perimeter, preserving an uninterrupted walk-around route.
 function validate(m,p){
  const [x,y,w,h]=p.rect;
  if(x<1||y<1||x+w>=m.w||y+h>=m.h)return 'bounds';
  for(let j=y-1;j<=y+h;j++)for(let i=x-1;i<=x+w;i++){
   if(!flat.has(m.tiles[j]?.[i])||reserved(m,i,j))return `reserved or non-flat ${i},${j}`;
  }
  if(p.expectedGround.some((row,j)=>row!==m.tiles[y+j].slice(x,x+w).join('')))return 'baseline changed';
  if(p.rows.length!==h||p.rows.some(r=>r.length!==w||/[^hS|]/.test(r)))return 'invalid rows';
  return null;
 }
 function apply(m,p){
  const err=validate(m,p);if(err){issues.push(`${p.id}: ${err}`);return false;}
  const [x,y]=p.rect;
  for(let j=0;j<p.rows.length;j++)for(let i=0;i<p.rows[j].length;i++)m.set(x+i,y+j,p.rows[j][i]);
  // Non-solid inspection point on the upper terrace. Existing V10 interact/render hook handles it.
  const [ix,iy]=p.infoPos;
  EVENTS[p.id]=G=>G.say(p.dialogue);
  V10_MAP.points.set(key(ix,iy),{id:p.id,region:p.region,pos:p.infoPos,name:p.name,dialogue:[p.dialogue],postClear:[],blocking:false,prop:'v9_notice'});
  applied.push(p.id);return true;
 }
 // Conservative plaza/street check: a width×width walkable footprint must fit and translate.
 // No diagonal travel; checks flat ground only. Audits do NOT modify geometry or clear gates.
 function widthPath(m,start,end,width,radius=3,extraBlocked=()=>false){
  const valid=(x,y)=>{for(let j=0;j<width;j++)for(let i=0;i<width;i++){
   const a=x+i,b=y+j,ch=m.tiles[b]?.[a];
   if(!flat.has(ch)&&ch!=='=')return false;
   if(m.objects[key(a,b)]&& !['warp','event','portal','plate'].includes(m.objects[key(a,b)].type))return false;
   if(m.crates.some(c=>c.x===a&&c.y===b)||extraBlocked(a,b))return false;
  }return true;};
  const near=(p,x,y)=>Math.abs(x+(width-1)/2-p[0])+Math.abs(y+(width-1)/2-p[1])<=radius;
  // Seed only in same component as endpoint (caller must supply gate-safe allowed region/segment).
  const q=[],seen=new Set();
  for(let y=Math.max(0,start[1]-radius-width);y<=start[1]+radius;y++)for(let x=Math.max(0,start[0]-radius-width);x<=start[0]+radius;x++)if(near(start,x,y)&&valid(x,y)){q.push([x,y]);seen.add(key(x,y));}
  for(let i=0;i<q.length;i++){const [x,y]=q[i];if(near(end,x,y))return true;for(const [dx,dy] of ds){const a=x+dx,b=y+dy,k=key(a,b);if(!seen.has(k)&&valid(a,b)){seen.add(k);q.push([a,b]);}}}
  return false;
 }
 function audit(m,extraBlocked){return C.routes.map(r=>({id:r.id,target:C.widths[r.kind].target,minimum:C.widths[r.kind].minimum,targetPass:widthPath(m,r.start,r.end,C.widths[r.kind].target,r.endpointSearchRadius,extraBlocked),minimumPass:widthPath(m,r.start,r.end,C.widths[r.kind].minimum,r.endpointSearchRadius,extraBlocked)}));}
 function install(){if(MAP_CACHE.trondheim)throw Error('Register terrain before getMap');(MAP_DEFS.trondheim.after||=[]).push(m=>{for(const p of C.terraces)apply(m,p);});}
 return {install,validate,apply,widthPath,audit,applied,issues};
})();
// FolkNettside: installert. Gamle lagringer som står i et endret rektangel flyttes i v10FixPosition() (game.js).
V10_TERRAIN.install();
