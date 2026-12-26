// Small SMILES reader and 2D layout. Kekule.js can write SMILES but not read it,
// and its clean-up needs OpenBabel, so both are done here.

const ELEMENTS=new Set(("H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr "+
  "Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg "+
  "Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og").split(" "));
const BOND_ORDER={"-":1,"=":2,"#":3,":":4,"/":1,"\\":1};

export function parseSmiles(input){
  const text=String(input||"").trim().split(/\s+/)[0]||"";
  if(!text)throw new Error("Tom SMILES-streng");
  const atoms=[],bonds=[],branches=[],rings=new Map();
  let previous=null,pending=null,i=0;
  const fail=()=>{throw new Error("Ugyldig SMILES ved tegn "+(i+1))};
  const bond=(a,b,order)=>{
    if(a===b||bonds.some(x=>(x.a===a&&x.b===b)||(x.a===b&&x.b===a)))fail();
    bonds.push({a,b,order:order??(atoms[a].aromatic&&atoms[b].aromatic?4:1)});
  };
  const addAtom=atom=>{
    atoms.push(atom);
    if(previous!==null)bond(previous,atoms.length-1,pending);
    previous=atoms.length-1;pending=null;
  };
  while(i<text.length){
    const char=text[i];
    if(char==="("){if(previous===null)fail();branches.push(previous);i++;continue}
    if(char===")"){if(!branches.length||pending!==null)fail();previous=branches.pop();i++;continue}
    if(char in BOND_ORDER){if(previous===null||pending!==null)fail();pending=BOND_ORDER[char];i++;continue}
    if(char==="."){if(pending!==null)fail();previous=null;i++;continue}
    if(char==="%"||/\d/.test(char)){
      if(previous===null)fail();
      const match=char==="%"?/^%(\d\d)/.exec(text.slice(i)):[char,char];
      if(!match)fail();
      const key=Number(match[1]),open=rings.get(key);
      if(open){bond(open.atom,previous,pending??open.order);rings.delete(key)}
      else rings.set(key,{atom:previous,order:pending});
      pending=null;i+=match[0].length;continue;
    }
    if(char==="["){
      const end=text.indexOf("]",i);
      const match=end>0&&/^\[(\d+)?([A-Z][a-z]?|se|as|[bcnops])(@{0,2})(?:H(\d*))?(\+\d+|-\d+|\++|-+)?(?::\d+)?\]/.exec(text.slice(i,end+1));
      if(!match)fail();
      const [,isotope,symbol,,hydrogens,sign]=match;
      const element=symbol[0].toUpperCase()+symbol.slice(1);
      if(!ELEMENTS.has(element))fail();
      const charge=!sign?0:/\d/.test(sign)?Number(sign):(sign[0]==="+"?1:-1)*sign.length;
      addAtom({element,aromatic:symbol[0]===symbol[0].toLowerCase(),charge,isotope:isotope?Number(isotope):0,
        hydrogens:match[0].includes("H")&&element!=="H"?Number(hydrogens||1):0});
      i=end+1;continue;
    }
    const match=/^(Cl|Br|B|C|N|O|P|S|F|I|b|c|n|o|p|s|\*)/.exec(text.slice(i));
    if(!match)fail();
    const symbol=match[0];
    addAtom({element:symbol==="*"?"*":symbol.length===2?symbol:symbol.toUpperCase(),aromatic:/^[bcnops]$/.test(symbol),charge:0,isotope:0,hydrogens:null});
    i+=symbol.length;
  }
  if(!atoms.length||branches.length||rings.size||pending!==null)fail();
  kekulize(atoms,bonds);
  return {atoms,bonds,stereo:/[@/\\]/.test(text)};
}

// Turn aromatic bonds into alternating single and double bonds.
function kekulize(atoms,bonds){
  const aromatic=bonds.filter(b=>b.order===4);
  const needs=new Set();
  atoms.forEach((atom,index)=>{
    if(!atom.aromatic)return;
    const own=bonds.filter(b=>b.a===index||b.b===index);
    if(own.some(b=>b.order===2||b.order===3))return;
    const degree=own.length+(atom.hydrogens||0);
    const {element,charge}=atom;
    if(element==="C"?charge===0&&degree<=3
      :element==="N"||element==="P"?degree<=(charge>0?3:2)
      :element==="O"||element==="S"?charge>0:false)needs.add(index);
  });
  aromatic.forEach(b=>b.order=1);
  let steps=0;
  const match=()=>{
    if(!needs.size)return true;
    if(++steps>20000)return false;
    let best=null,options=null;
    for(const atom of needs){
      const list=aromatic.filter(b=>(b.a===atom&&needs.has(b.b))||(b.b===atom&&needs.has(b.a)));
      if(!options||list.length<options.length){best=atom;options=list}
    }
    for(const b of options){
      const other=b.a===best?b.b:b.a;
      needs.delete(best);needs.delete(other);b.order=2;
      if(match())return true;
      needs.add(best);needs.add(other);b.order=1;
    }
    return false;
  };
  if(!match())throw new Error("Klarte ikke å fordele dobbeltbindingene i den aromatiske ringen");
}

function findRings(count,neighbours,bonds){
  const found=new Map();
  for(const {a,b} of bonds){
    // The shortest way from a to b that does not use the bond itself.
    const from=new Array(count).fill(-1);from[a]=a;
    const queue=[a];
    while(queue.length&&from[b]<0){
      const atom=queue.shift();
      for(const next of neighbours[atom]){
        if(from[next]>=0||(atom===a&&next===b))continue;
        from[next]=atom;queue.push(next);
      }
    }
    if(from[b]<0)continue;
    const ring=[b];
    while(ring.at(-1)!==a)ring.push(from[ring.at(-1)]);
    found.set([...ring].sort((x,y)=>x-y).join(),ring);
  }
  return [...found.values()].sort((x,y)=>x.length-y.length);
}

export function layoutMolecule(count,bonds,length=1){
  const neighbours=Array.from({length:count},()=>[]);
  for(const {a,b} of bonds){neighbours[a].push(b);neighbours[b].push(a)}
  const rings=findRings(count,neighbours,bonds);
  const position=new Array(count).fill(null);
  const turn=new Array(count).fill(1);
  const done=new Set();
  const at=(point,angle,distance=1)=>({x:point.x+Math.cos(angle)*distance,y:point.y+Math.sin(angle)*distance});
  const angleTo=(from,to)=>Math.atan2(to.y-from.y,to.x-from.x);
  const crowding=point=>position.reduce((sum,other)=>other?sum+1/(0.05+(point.x-other.x)**2+(point.y-other.y)**2):sum,0);
  const centreOf=points=>({x:points.reduce((s,p)=>s+p.x,0)/points.length,y:points.reduce((s,p)=>s+p.y,0)/points.length});

  // Place a ring as a regular polygon on the side of what is already drawn that has most room.
  function placeRing(ring){
    const n=ring.length,radius=0.5/Math.sin(Math.PI/n),step=2*Math.PI/n;
    const placed=ring.filter(atom=>position[atom]);
    if(placed.length===n)return;
    const candidates=[];
    const polygon=(centre,index,direction)=>ring.map((atom,k)=>at(centre,angleTo(centre,position[ring[index]])+direction*step*(k-index),radius));
    const shared=ring.findIndex((atom,k)=>position[atom]&&position[ring[(k+1)%n]]);
    if(shared>=0){
      const p=position[ring[shared]],q=position[ring[(shared+1)%n]];
      const middle=centreOf([p,q]),normal=angleTo(p,q)+Math.PI/2;
      for(const side of [0,Math.PI]){
        const centre=at(middle,normal+side,radius*Math.cos(Math.PI/n));
        let delta=angleTo(centre,q)-angleTo(centre,p);
        delta=Math.atan2(Math.sin(delta),Math.cos(delta));
        candidates.push(polygon(centre,shared,Math.sign(delta)||1));
      }
    }else if(placed.length){
      const anchor=ring.indexOf(placed[0]),point=position[placed[0]];
      const around=neighbours[placed[0]].filter(a=>position[a]);
      const away=around.length?angleTo(centreOf(around.map(a=>position[a])),point):0;
      candidates.push(polygon(at(point,away,radius),anchor,1));
    }else{
      const centre={x:0,y:0};
      candidates.push(ring.map((atom,k)=>at(centre,Math.PI/2+step*k,radius)));
    }
    const cost=points=>points.reduce((sum,point,k)=>position[ring[k]]?sum:sum+crowding(point),0);
    candidates.sort((x,y)=>cost(x)-cost(y));
    ring.forEach((atom,k)=>{if(!position[atom])position[atom]=candidates[0][k]});
  }

  function placeRingSystem(start){
    const queue=rings.filter(ring=>ring.includes(start));
    while(queue.length){
      // Prefer a ring that shares a bond with the drawing, so fused rings stay regular.
      let index=queue.findIndex(ring=>ring.some((atom,k)=>position[atom]&&position[ring[(k+1)%ring.length]]));
      const ring=queue.splice(Math.max(index,0),1)[0];
      if(done.has(ring))continue;
      done.add(ring);placeRing(ring);
      for(const other of rings)if(!done.has(other)&&!queue.includes(other)&&other.some(a=>ring.includes(a)))queue.push(other);
    }
  }

  function placeNeighbours(atom){
    const open=neighbours[atom].filter(a=>!position[a]);
    if(!open.length)return;
    const here=position[atom];
    const used=neighbours[atom].filter(a=>position[a]).map(a=>angleTo(here,position[a]));
    open.forEach((next,k)=>{
      if(position[next])return;
      let angle;
      const linear=bonds.filter(b=>b.a===atom||b.b===atom).some(b=>b.order===3)||
        bonds.filter(b=>(b.a===atom||b.b===atom)&&b.order===2).length===2;
      if(!used.length)angle=-Math.PI/6;
      else if(used.length===1&&open.length===1){
        if(linear)angle=used[0]+Math.PI;
        else{
          const options=[turn[atom],-turn[atom]].map(sign=>used[0]+sign*2*Math.PI/3);
          angle=crowding(at(here,options[1]))<crowding(at(here,options[0]))*0.7?options[1]:options[0];
        }
      }else{
        // Put it in the middle of the widest free gap.
        const sorted=[...used].map(a=>(a+4*Math.PI)%(2*Math.PI)).sort((x,y)=>x-y);
        let gap=-1,begin=0;
        sorted.forEach((a,j)=>{
          const size=j+1<sorted.length?sorted[j+1]-a:sorted[0]+2*Math.PI-a;
          if(size>gap){gap=size;begin=a}
        });
        angle=begin+gap/(used.length===1?open.length-k+1:open.length-k+1);
      }
      position[next]=at(here,angle);used.push(angle);turn[next]=-turn[atom];
    });
  }

  // Bridged rings cannot be regular polygons: even out the bond lengths with springs.
  function relax(members){
    if(!bonds.some(({a,b})=>members.includes(a)&&Math.abs(Math.hypot(position[a].x-position[b].x,position[a].y-position[b].y)-1)>0.2))return;
    for(let round=0;round<400;round++){
      for(const i of members)for(const j of members){
        if(i>=j)continue;
        const dx=position[j].x-position[i].x,dy=position[j].y-position[i].y,d=Math.hypot(dx,dy)||0.01;
        const bonded=neighbours[i].includes(j),second=!bonded&&neighbours[i].some(a=>neighbours[j].includes(a));
        const target=bonded?1:second?Math.sqrt(3):Math.max(d,1.5);
        const push=(d-target)/d*(bonded?0.2:second?0.05:0.02);
        position[i]={x:position[i].x+dx*push,y:position[i].y+dy*push};
        position[j]={x:position[j].x-dx*push,y:position[j].y-dy*push};
      }
    }
  }

  // Mirror or swing a side chain where it lands on top of other atoms.
  function untangle(members){
    relax(members);
    const clashes=()=>{
      let sum=0;
      for(const i of members)for(const j of members){
        if(i<j&&!neighbours[i].includes(j))sum+=Math.max(0,0.8-Math.hypot(position[i].x-position[j].x,position[i].y-position[j].y));
      }
      return sum;
    };
    const branch=(from,root)=>{
      const seen=[from];
      for(let i=0;i<seen.length;i++)for(const next of neighbours[seen[i]]){
        if(seen[i]===from&&next===root)continue;
        if(next===root)return null;
        if(!seen.includes(next))seen.push(next);
      }
      return seen;
    };
    for(let round=0;round<4&&clashes()>0;round++){
      for(const {a,b} of bonds){
        if(!members.includes(a))continue;
        for(const [root,from] of [[a,b],[b,a]]){
          const side=branch(from,root);
          if(!side||side.length*2>members.length||clashes()===0)continue;
          const origin=position[root],axis=angleTo(origin,position[from]);
          const original=side.map(i=>position[i]);
          let best=original,score=clashes();
          for(const [mirror,swing] of [[true,0],[false,Math.PI/6],[false,-Math.PI/6],[false,Math.PI/3],[false,-Math.PI/3]]){
            side.forEach((i,k)=>{
              const distance=Math.hypot(original[k].x-origin.x,original[k].y-origin.y),angle=angleTo(origin,original[k]);
              position[i]=at(origin,mirror?2*axis-angle:angle+swing,distance);
            });
            const value=clashes();
            if(value<score-1e-9){score=value;best=side.map(i=>position[i])}
          }
          side.forEach((i,k)=>{position[i]=best[k]});
        }
      }
    }
  }

  let offset=0;
  for(let start=0;start<count;start++){
    if(position[start])continue;
    const members=[start];
    for(let i=0;i<members.length;i++)for(const next of neighbours[members[i]])if(!members.includes(next))members.push(next);
    const inRing=rings.find(ring=>members.includes(ring[0]));
    const first=inRing?inRing[0]:members.find(a=>neighbours[a].length<=1)??start;
    // Each fragment is drawn on its own and then moved to the right of the previous ones.
    const earlier=position.map((p,i)=>p&&[i,p]).filter(Boolean);
    for(const [i] of earlier)position[i]=null;
    if(inRing)placeRingSystem(first);else position[first]={x:0,y:0};
    const queue=members.filter(a=>position[a]);
    for(let i=0;i<queue.length;i++){
      const atom=queue[i],fresh=neighbours[atom].filter(a=>!position[a]);
      placeNeighbours(atom);
      for(const next of fresh)if(rings.some(ring=>ring.includes(next)))placeRingSystem(next);
      for(const a of members)if(position[a]&&!queue.includes(a))queue.push(a);
    }
    untangle(members);
    const xs=members.map(a=>position[a].x),shift=offset-Math.min(...xs);
    for(const a of members)position[a]={x:position[a].x+shift,y:position[a].y};
    offset=Math.max(...xs)+shift+1.5;
    for(const [i,p] of earlier)position[i]=p;
  }
  return position.map(p=>({x:p.x*length,y:p.y*length}));
}

const field=(value,width)=>String(value).padStart(width);
const coordinate=value=>field(value.toFixed(4),10);

export function smilesToMolfile(smiles,length=1.5){
  const {atoms,bonds,stereo}=parseSmiles(smiles);
  if(atoms.length>999||bonds.length>999)throw new Error("Molekylet er for stort (maks. 999 atomer)");
  const position=layoutMolecule(atoms.length,bonds,length);
  const lines=["","  folkestad-v2","",field(atoms.length,3)+field(bonds.length,3)+"  0  0  0  0  0  0  0  0999 V2000"];
  atoms.forEach((atom,i)=>lines.push(coordinate(position[i].x)+coordinate(position[i].y)+coordinate(0)+" "+atom.element.padEnd(3)+" 0  0  0  0  0  0  0  0  0  0  0  0"));
  for(const {a,b,order} of bonds)lines.push(field(a+1,3)+field(b+1,3)+field(order,3)+"  0  0  0  0");
  for(const [tag,key] of [["CHG","charge"],["ISO","isotope"]]){
    atoms.forEach((atom,i)=>{if(atom[key])lines.push("M  "+tag+"  1"+field(i+1,4)+field(atom[key],4))});
  }
  lines.push("M  END");
  return {molfile:lines.join("\n")+"\n",stereo,atoms:atoms.length};
}

// Give every atom in a V2000 molfile new coordinates and keep the rest as it was.
export function relayoutMolfile(molfile){
  const lines=String(molfile).split(/\r?\n/);
  const atomCount=Number(lines[3]?.slice(0,3)),bondCount=Number(lines[3]?.slice(3,6));
  if(!atomCount||!Number.isFinite(bondCount))return null;
  const points=lines.slice(4,4+atomCount).map(line=>({x:Number(line.slice(0,10)),y:Number(line.slice(10,20))}));
  const rows=lines.slice(4+atomCount,4+atomCount+bondCount);
  // Wedge bonds describe 3D shape, which moving atoms around could turn into the mirror image.
  if(rows.some(line=>Number(line.slice(9,12))))return {stereo:true};
  const bonds=rows.map(line=>({a:Number(line.slice(0,3))-1,b:Number(line.slice(3,6))-1,order:Number(line.slice(6,9))}));
  const sizes=bonds.map(({a,b})=>Math.hypot(points[a].x-points[b].x,points[a].y-points[b].y)).sort((x,y)=>x-y);
  const position=layoutMolecule(atomCount,bonds,sizes[sizes.length>>1]||0.8);
  const middle=list=>["x","y"].map(k=>(Math.min(...list.map(p=>p[k]))+Math.max(...list.map(p=>p[k])))/2);
  const [ox,oy]=middle(points),[nx,ny]=middle(position);
  position.forEach((p,i)=>{lines[4+i]=coordinate(p.x-nx+ox)+coordinate(p.y-ny+oy)+lines[4+i].slice(20)});
  return {molfile:lines.join("\n")};
}
