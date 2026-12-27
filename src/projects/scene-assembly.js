// How a model comes apart and how its working parts move. Plain numbers only, so it can be tested without WebGL.
// A part is {name,label,min:[x,y,z],max:[x,y,z]} in the scene's own coordinates: y up, longest side of the model 2.
// A plan has one list of legs per part: {d:[x,y,z],a,b} is a move of d while the slider goes from a to b (0 to 1).

const GAP=.09,SPREAD=.65,FREE=.4,WIDEST=3.6;
const FASTENER=/screw|skrue|bolt(?!e?r?on)|(?:^|[^a-z])nuts?(?![a-z])|locknut|mutter|washer|grub/i;

export const clamp01=value=>Math.min(1,Math.max(0,value));
/** Eased share of the way from a to b. */
export const ramp=(value,a,b)=>{const t=b>a?clamp01((value-a)/(b-a)):value>=b?1:0;return t*t*(3-2*t)};
const size=(box,i)=>box.max[i]-box.min[i];
const middle=(box,i)=>(box.max[i]+box.min[i])/2;
const longest=box=>Math.max(size(box,0),size(box,1),size(box,2));
const volume=box=>size(box,0)*size(box,1)*size(box,2);
const unite=(into,box,d=[0,0,0])=>{for(let i=0;i<3;i++){into.min[i]=Math.min(into.min[i],box.min[i]+d[i]);into.max[i]=Math.max(into.max[i],box.max[i]+d[i])}return into};
const emptyBox=()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]});
const touches=(a,b,slack)=>[0,1,2].every(i=>a.min[i]<=b.max[i]+slack&&b.min[i]<=a.max[i]+slack);
export const isFastener=part=>FASTENER.test(part.name+" "+(part.label||""));

/** Parts that share a name are one body. */
function bodies(parts){
  const map=new Map();
  for(const part of parts){
    if(!map.has(part.name))map.set(part.name,{name:part.name,label:part.label||"",...emptyBox()});
    unite(map.get(part.name),part);
  }
  return map;
}

/** The axis a stack of parts is built along: the one most of the broad, flat parts are thin in. 0, 1 or 2. */
export function stackAxis(parts){
  const score=[0,0,0];
  for(const part of parts){
    const sides=[size(part,0),size(part,1),size(part,2)],thin=sides.indexOf(Math.min(...sides));
    const [small,mid,big]=[...sides].sort((a,b)=>a-b);
    if(mid>0)score[thin]+=mid*big*(1-small/mid);
  }
  const best=Math.max(...score);
  if(best>0)return score.indexOf(best);
  // Nothing is flat: take the longest side of the whole model.
  const all=parts.reduce((box,part)=>unite(box,part),emptyBox()),sides=[size(all,0),size(all,1),size(all,2)];
  return sides.indexOf(Math.max(...sides));
}

/** The longest side of one part, as a unit vector: what a turning part turns about when nothing else is said. */
export function mainAxis(part){
  // A wheel or a propeller is thin along its own axis and about as wide as it is high.
  const sides=[size(part,0),size(part,1),size(part,2)],order=[0,1,2].sort((a,b)=>sides[a]-sides[b]);
  const [thin,mid,big]=order.map(i=>sides[i]);
  const axis=big-mid<mid-thin?order[0]:order[2];
  return [0,1,2].map(i=>i===axis?1:0);
}

/** The assembly steps of an imported build as moves: who was fitted on what, and from which side. */
export function buildMoves(details,up="z"){
  const moves=[];
  (details?.build?.steps||[]).forEach((step,index)=>{
    for(const move of step?.moves||[]){
      const from=direction(move.from,up);
      if(!from||!Array.isArray(move.add)||!move.add.length)continue;
      moves.push({add:move.add.map(String),on:(move.on||[]).map(String),dir:from,screw:move.by==="screw",step:index});
    }
  });
  return moves;
}
/** "+x", "-z" or [x,y,z] in the drawing's axes, as a unit vector in the scene's axes. */
export function direction(from,up="z"){
  let v=null;
  if(Array.isArray(from)&&from.length===3&&from.every(Number.isFinite))v=[...from];
  else{
    const match=/^([+-])([xyz])$/.exec(String(from??""));
    if(match){v=[0,0,0];v["xyz".indexOf(match[2])]=match[1]==="-"?-1:1}
  }
  if(!v)return null;
  const length=Math.hypot(...v);
  if(!length)return null;
  return toScene(v,up).map(value=>value/length);
}
export const toScene=([x,y,z],up="z")=>up==="y"?[x,y,z]:[x,z,0-y];

/** How far a box has to travel along u to be clear of another one, or 0 when they pass each other. */
function clearance(box,other,u){
  let low=0,high=0;
  for(let i=0;i<3;i++){
    // Seen across the travel, the two must overlap to be in each other's way.
    if(Math.abs(u[i])<.5&&(box.min[i]>=other.max[i]-.004||other.min[i]>=box.max[i]-.004))return 0;
    low+=Math.min(box.min[i]*u[i],box.max[i]*u[i]);high+=Math.max(other.min[i]*u[i],other.max[i]*u[i]);
  }
  return high-low+GAP;
}

/** Order of leaving: a later group of keys starts later. Returns key -> [from,to]. */
function windows(keys){
  const sorted=[...new Set(keys)].sort((a,b)=>a-b),last=Math.max(1,sorted.length-1);
  const long=sorted.length>1?1-SPREAD:1;
  return new Map(sorted.map((key,i)=>{const a=i/last*SPREAD;return [key,[a,Math.min(1,a+long)]]}));
}

/** The plan of an imported build: each part leaves the way it was fitted, last fitted first. */
function planFromBuild(map,moves){
  const nodes=new Map();
  moves.forEach((move,id)=>{
    for(const name of move.add){
      if(!map.has(name)||nodes.has(name))continue;
      let on=move.on.find(other=>other!==name&&map.has(other))||"";
      for(let up=on;up;up=nodes.get(up)?.on||"")if(up===name){on="";break}
      // A screw leaves before the lid it was put in together with.
      nodes.set(name,{name,on,dir:move.dir,move:id,key:-(move.step+(move.screw?.5:0)),d:0});
    }
  });
  const children=new Map();
  for(const node of nodes.values())children.set(node.on,[...children.get(node.on)||[],node]);

  // Distances from the inside out: a part takes everything fitted on it along.
  const whole=new Map(),seen=new Set();
  /** The boxes of a part and everything on it, where they are when those have moved off it. */
  const settle=name=>{
    if(whole.has(name))return whole.get(name);
    const own=map.get(name),boxes=[own];
    if(seen.has(name))return boxes;
    seen.add(name);
    const groups=new Map();
    for(const child of children.get(name)||[])groups.set(child.move,[...groups.get(child.move)||[],child]);
    const placed=[own];
    for(const group of [...groups.values()].sort((a,b)=>a[0].move-b[0].move)){
      const stacks=group.map(child=>settle(child.name)),u=group[0].dir;
      let d=GAP;
      for(const stack of stacks)for(const moving of stack)d=Math.max(d,clearance(moving,own,u));
      // Far out of a long tube the model would be too small to see: a deep part comes most of the way, not all of it.
      if(d>FREE)d=FREE+(d-FREE)*.3;
      // Past what already went the same way it must go all the way, or the two would end up inside each other.
      for(const stack of stacks)for(const moving of stack)for(const other of placed.slice(1))d=Math.max(d,clearance(moving,other,u));
      group.forEach((child,i)=>{
        child.d=d;
        const offset=u.map(value=>value*d);
        for(const box of stacks[i]){const moved=unite(emptyBox(),box,offset);placed.push(moved);boxes.push(moved)}
      });
    }
    whole.set(name,boxes);
    return boxes;
  };
  for(const name of map.keys())if(!nodes.get(name)?.on)settle(name);

  const timing=windows([...nodes.values()].map(node=>node.key)),plan=new Map();
  for(const name of map.keys()){
    const legs=[];
    for(let node=nodes.get(name),guard=0;node&&guard<40;node=nodes.get(node.on),guard++){
      const [a,b]=timing.get(node.key);
      legs.push({d:node.dir.map(value=>value*node.d),a,b});
    }
    plan.set(name,legs);
  }
  shrink(map,plan);
  return plan;
}

/** Keeps the opened model within reach: all moves are shortened alike when it would grow too long. */
function shrink(map,plan){
  const extent=factor=>{
    const all=emptyBox();
    for(const [name,part] of map){
      const d=[0,0,0];
      for(const leg of plan.get(name))for(let i=0;i<3;i++)d[i]+=leg.d[i]*factor;
      unite(all,part,d);
    }
    return longest(all);
  };
  if(extent(1)<=WIDEST)return;
  let low=0,high=1;
  for(let i=0;i<16;i++){const mid=(low+high)/2;if(extent(mid)>WIDEST)high=mid;else low=mid}
  for(const legs of plan.values())legs.forEach((leg,i)=>{legs[i]={...leg,d:leg.d.map(value=>value*low)}});
}

/** The plan of a model without assembly steps, read from the shapes of its parts. */
function planFromShapes(map){
  const list=[...map.values()],plan=new Map(list.map(part=>[part.name,[]]));
  if(list.length<2)return plan;
  const all=list.reduce((box,part)=>unite(box,part),emptyBox()),axis=stackAxis(list),across=[0,1,2].filter(i=>i!==axis);
  const vector=(i,value)=>[0,1,2].map(at=>at===i?value:0);
  const overlapsAcross=(a,b)=>across.every(i=>Math.min(a.max[i],b.max[i])-Math.max(a.min[i],b.min[i])>.02);
  // Flat tiles side by side do not lie on each other: they are pulled apart in their own plane.
  const pairs=list.length*(list.length-1)/2;
  let stacked=0;
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++)if(overlapsAcross(list[i],list[j]))stacked++;
  if(stacked<pairs*.1){
    const reach=part=>Math.hypot(...across.map(i=>middle(part,i)-middle(all,i)));
    const order=[...list].sort((a,b)=>reach(b)-reach(a)),timing=windows(order.map(part=>-Math.round(reach(part)*20)));
    for(const part of order){
      const [a,b]=timing.get(-Math.round(reach(part)*20));
      plan.set(part.name,[{d:[0,1,2].map(i=>i===axis?0:(middle(part,i)-middle(all,i))*.3),a,b}]);
    }
    return plan;
  }

  const screws=list.filter(part=>isFastener(part)&&longest(part)<.4),loose=new Set(screws);
  // Small parts that sit on the side of the model, such as push buttons, leave sideways.
  const side=new Map();
  for(const part of list){
    if(loose.has(part)||longest(part)>.4)continue;
    for(const i of across){
      const half=size(all,i)/2,offCentre=middle(part,i)-middle(all,i);
      if(size(part,i)<.2&&Math.abs(offCentre)>half*.85&&Math.abs(offCentre)+size(part,i)/2>half-.08){side.set(part,[i,Math.sign(offCentre)]);break}
    }
  }
  // Small parts stay with what they sit on: a board keeps its components.
  const carriers=list.filter(part=>!loose.has(part)&&!side.has(part)&&longest(part)>=.2),host=new Map();
  for(const part of list){
    if(loose.has(part)||side.has(part)||longest(part)>=.2)continue;
    let best=null,score=Infinity;
    for(const other of carriers){
      if(!touches(part,other,.03))continue;
      const away=Math.abs(middle(other,axis)-middle(part,axis))+volume(other)*.05;
      if(away<score){score=away;best=other}
    }
    if(best)host.set(part,best);
  }
  const main=list.filter(part=>!loose.has(part)&&!side.has(part)&&!host.has(part));
  const groups=new Map(main.map(part=>[part,unite(emptyBox(),part)]));
  for(const [part,on] of host)unite(groups.get(on),part);

  // Layers along the axis, in the order they lie in.
  const layers=[];
  for(const part of [...main].sort((a,b)=>middle(a,axis)-middle(b,axis))){
    const box=groups.get(part),layer=layers.at(-1);
    if(layer&&Math.abs(middle(part,axis)-layer.at)<.025){layer.parts.push(part);unite(layer.box,box)}
    else layers.push({at:middle(part,axis),parts:[part],box:unite(emptyBox(),box)});
  }
  let core=0;
  layers.forEach((layer,i)=>{if(volume(layer.box)>volume(layers[core].box))core=i});
  const gap=Math.min(GAP,1.2/layers.length);
  if(layers.length){
    layers[core].d=0;
    let edge=layers[core].box.max[axis];
    for(let i=core+1;i<layers.length;i++){const {box}=layers[i];layers[i].d=Math.max(0,edge+gap-box.min[axis]);edge=box.max[axis]+layers[i].d}
    edge=layers[core].box.min[axis];
    for(let i=core-1;i>=0;i--){const {box}=layers[i];layers[i].d=Math.min(0,edge-gap-box.max[axis]);edge=box.min[axis]+layers[i].d}
  }
  // The outermost layers leave first.
  const depth=i=>i<core?i:layers.length-1-i,timing=windows(layers.map((layer,i)=>1+depth(i)).concat(1));
  const legOf=new Map();
  layers.forEach((layer,i)=>{
    const [a,b]=timing.get(1+depth(i));
    for(const part of layer.parts){const leg={d:vector(axis,layer.d),a,b};legOf.set(part,leg);plan.set(part.name,[leg])}
  });
  for(const [part,on] of host)plan.set(part.name,plan.get(on.name));
  for(const [part,[i,sign]] of side)plan.set(part.name,[{d:vector(i,sign*.28),a:0,b:.4}]);
  // A screw goes out first, then follows the outermost part it holds.
  for(const screw of screws){
    const out=Math.sign(middle(screw,axis)-middle(all,axis))||1;
    let held=null,far=-Infinity;
    for(const other of main){
      if(!touches(screw,other,.02))continue;
      const at=out*(middle(other,axis)-middle(all,axis));
      if(at>far){far=at;held=other}
    }
    const lead={d:vector(axis,out*(size(screw,axis)+GAP*1.5)),a:0,b:.3};
    plan.set(screw.name,held?[...plan.get(held.name),lead]:[lead]);
  }
  return plan;
}

/**
 * The way a model is taken apart. moves come from buildMoves(); without them the shapes decide.
 * overrides: [{parts:["name or start of name"],move:[x,y,z] in scene units,from,to}] replaces the legs of those parts.
 * Returns one list of legs for each entry of parts.
 */
export function assemblyPlan(parts,{moves=[],overrides=[]}={}){
  const map=bodies(parts);
  const known=moves.some(move=>move.add.some(name=>map.has(name)));
  const plan=known?planFromBuild(map,moves):planFromShapes(map);
  for(const item of overrides){
    for(const index of matchParts(parts,item.parts))plan.set(parts[index].name,[{d:item.move,a:item.from??0,b:item.to??1}]);
  }
  return parts.map(part=>plan.get(part.name)||[]);
}

/** Where a part is when the slider stands at value: writes into out and returns it. */
export function offsetAt(legs,value,out=[0,0,0]){
  out[0]=out[1]=out[2]=0;
  for(const {d,a,b} of legs){
    const k=ramp(value,a,b);
    out[0]+=d[0]*k;out[1]+=d[1]*k;out[2]+=d[2]*k;
  }
  return out;
}

/** Where part i of a chain is after "places" steps towards its start: between list places at and at+1 (share t). */
export function chainAt(i,places){
  const j=i-places,at=Math.floor(j);
  // Past the start by less than one place it is on its way out; further than that it is gone.
  if(j<0)return {at:0,t:0,out:j>-1?-j:1,gone:j<=-1};
  return {at,t:j-at,out:0,gone:false};
}

/** Indices of the parts a list of names points to: a body name, the start of one, or "name[2..9]". In index order. */
export function matchParts(parts,wanted){
  const found=[];
  const number=name=>Number(/\[(\d+)\]$/.exec(name)?.[1]??0);
  for(const item of wanted){
    const range=/^(.*)\[(\d+)\.\.(\d+)\]$/.exec(item);
    const exact=!range&&parts.some(part=>part.name===item);
    const hits=parts.map((part,index)=>({part,index})).filter(({part})=>range
      ?part.name.startsWith(range[1]+"[")&&number(part.name)>=Number(range[2])&&number(part.name)<=Number(range[3])
      :exact?part.name===item:part.name.startsWith(item));
    hits.sort((a,b)=>number(a.part.name)-number(b.part.name));
    for(const {index} of hits)if(!found.includes(index))found.push(index);
  }
  return found;
}

/**
 * How far one step of a motion has come at phase 0..1 of its cycle. A move goes out between from and to and is
 * back again when the cycle ends; one that arrives ("in") starts out and goes home.
 */
export function stepAmount(step,phase){
  if(step.repeat>1){
    // Even strokes, one after the other.
    const t=clamp01((phase-step.from)/(step.to-step.from))*step.repeat;
    return t>=step.repeat?1:t%1;
  }
  // A chain goes at an even pace.
  if(step.kind==="advance")return clamp01((phase-step.from)/(step.to-step.from));
  const k=ramp(phase,step.from,step.to);
  if(step.stay)return k;
  const back=ramp(phase,.9,1);
  return step.in?1-k+back:k*(1-back);
}
