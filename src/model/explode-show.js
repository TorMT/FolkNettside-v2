/**
 * How a plan is shown on a page: the slider's time, the angle the opened model is seen from and, when the opened
 * arrangement is too long for the free area, its parts laid out in rows. Works on the plan's legs and the parts' boxes;
 * nothing goes through anything that the plan did not.
 *
 * items: [{box:{min:[x,y,z],max:[x,y,z]},legs:[{d:[x,y,z],a,b}]}]. view: {yaw,pitch}. aspect: width/height free.
 */
import {offsetAt,ramp} from "../projects/scene-assembly.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const mix=(a,b,t)=>a+(b-a)*t;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const turn=(angle,to)=>to-angle-Math.round((to-angle)/(2*Math.PI))*2*Math.PI;

/**
 * Slider value to plan time: stretches where nothing moves are left out, and each gets room as it shows.
 * extent(t): how large the model is on screen at plan time t; where that changes much the slider goes slowly,
 * so that the camera can follow.
 */
export function timeline(items,extent){
  const legs=items.flatMap(item=>item.legs.map(leg=>({a:leg.a,b:leg.b,far:Math.hypot(...leg.d)})));
  const marks=[...new Set(legs.flatMap(leg=>[leg.a,leg.b]))].sort((a,b)=>a-b),spans=[];
  for(let i=1;i<marks.length;i++){
    const a=marks[i-1],b=marks[i];
    // Time goes by how far the part that goes furthest has to go: nothing may dart across the screen.
    let far=0;
    for(const leg of legs)if(leg.a<b-1e-9&&leg.b>a+1e-9)far=Math.max(far,leg.far*(Math.min(b,leg.b)-Math.max(a,leg.a))/(leg.b-leg.a));
    if(far<=0||b-a<=1e-6)continue;
    for(let n=0;n<12;n++)spans.push({a:mix(a,b,n/12),b:mix(a,b,(n+1)/12),much:far/12});
  }
  if(!spans.length)return v=>v;
  const all=spans.reduce((sum,span)=>sum+span.much,0);
  for(const span of spans)span.grows=extent?Math.abs(Math.log(extent(span.b)/extent(span.a))):0;
  const grown=spans.reduce((sum,span)=>sum+span.grows,0),part=grown>.3?.15:0;
  let total=0;
  for(const span of spans){
    span.from=total;
    total+=.15/spans.length+(.85-part)*span.much/all+(part?part*span.grows/grown:0);
    span.to=total;
  }
  const curve=even(v=>{
    if(v<=0)return 0;
    if(v>=1)return 1;
    const at=v*total,span=spans.find(span=>at<=span.to)||spans.at(-1);
    return mix(span.a,span.b,clamp((at-span.from)/(span.to-span.from),0,1));
  });
  // The whole way: how far the furthest part goes in each stretch, one after the other.
  curve.way=all;
  return curve;
}
/** The same way through time without sudden changes of pace: a rising curve from 0 to 1, averaged over its neighbourhood. */
function even(curve){
  const count=512,near=16;
  let list=Array.from({length:count+1},(_,i)=>curve(i/count));
  // Beyond the ends the curve goes on mirrored, so 0 stays 0 and 1 stays 1.
  const at=i=>i<0?-list[-i]:i>count?2-list[2*count-i]:list[i];
  for(let round=0;round<3;round++){
    const next=[];
    for(let i=0;i<=count;i++){let sum=0;for(let j=-near;j<=near;j++)sum+=at(i+j);next.push(sum/(2*near+1))}
    list=next;
  }
  return v=>{
    if(v<=0)return 0;
    if(v>=1)return 1;
    const i=Math.floor(v*count);
    return mix(list[i],list[Math.min(count,i+1)],v*count-i);
  };
}

/** The rows of the model's rotation: screen right, screen up and towards the reader, in model coordinates. */
export function basis(yaw,pitch,tip=0){
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),c=Math.cos(tip),s=Math.sin(tip);
  const x=[cy,0,sy],y=[sp*sy,cp,-sp*cy],z=[-cp*sy,sp,cp*cy];
  return [x.map((value,i)=>c*value-s*y[i]),x.map((value,i)=>s*value+c*y[i]),z];
}
/** The angle that shows the model's axis across the screen, and the way along it that then points right. */
function facing(axis,view){
  let yaw=view.yaw;
  if(axis===0){const flip=Math.cos(view.yaw)<0?Math.PI:0;yaw=flip+clamp(turn(flip,view.yaw),-.22,.22)}
  if(axis===2){const side=Math.sin(view.yaw)<0?-Math.PI/2:Math.PI/2;yaw=side+clamp(turn(side,view.yaw),-.3,.3)}
  const A=[0,0,0];A[axis]=1;
  const [right,up]=basis(yaw,view.pitch);
  let x=dot(A,right),y=dot(A,up);
  const sign=axis===1?(y>0?-1:1):x<0?-1:1;
  A[axis]=sign;
  return {yaw,tip:-Math.atan2(dot(A,up),dot(A,right)),A};
}

const extent=(box,offset,along)=>{
  let middle=0,half=0;
  for(let k=0;k<3;k++){
    middle+=along[k]*((box.min[k]+box.max[k])/2+offset[k]);
    half+=Math.abs(along[k])*(box.max[k]-box.min[k])/2;
  }
  return [middle-half,middle+half];
};
function screenSize(items,offsets,right,up){
  let left=Infinity,far=-Infinity,low=Infinity,high=-Infinity;
  items.forEach((item,i)=>{
    const x=extent(item.box,offsets[i],right),y=extent(item.box,offsets[i],up);
    left=Math.min(left,x[0]);far=Math.max(far,x[1]);low=Math.min(low,y[0]);high=Math.max(high,y[1]);
  });
  return [far-left,high-low];
}

/** Parts whose boxes meet on screen and in depth go together, so that what is laid out never overlaps. */
function clusters(boxes){
  let list=boxes.map((box,i)=>({lo:[...box.lo],hi:[...box.hi],parts:[i]}));
  for(let again=true;again;){
    again=false;
    const next=[];
    for(const item of list.sort((a,b)=>a.lo[0]-b.lo[0])){
      const found=next.find(other=>[0,1,2].every(k=>item.lo[k]<other.hi[k]-1e-9&&other.lo[k]<item.hi[k]-1e-9));
      if(!found){next.push(item);continue}
      for(let k=0;k<3;k++){found.lo[k]=Math.min(found.lo[k],item.lo[k]);found.hi[k]=Math.max(found.hi[k],item.hi[k])}
      found.parts.push(...item.parts);again=true;
    }
    list=next;
  }
  return list;
}
/** Rows of a given width, filled in reading order; small things stand in columns beside the large ones. */
function shelves(list,width,gap){
  const rows=[];
  let row=null,column=null;
  for(const item of list){
    const w=item.hi[0]-item.lo[0],h=item.hi[1]-item.lo[1];
    if(column&&column.h+gap+h<=row.h){
      const wider=Math.max(column.w,w)-column.w;
      if(row.w+wider<=width){column.items.push(item);column.h+=gap+h;column.w+=wider;row.w+=wider;continue}
    }
    if(!row||row.w+gap+w>width){row={w:-gap,h,columns:[]};rows.push(row)}
    column={w,h,items:[item]};
    row.columns.push(column);row.w+=gap+w;row.h=Math.max(row.h,h);
  }
  const wide=Math.max(...rows.map(row=>row.w)),high=rows.reduce((sum,row)=>sum+row.h+gap*1.5,-gap*1.5);
  return {rows,wide,high};
}
/** Does b, moving by v against a, meet it on screen on the way? */
function cross(a,b,v){
  let from=0,to=1;
  for(let k=0;k<2;k++){
    const low=a.lo[k]-b.hi[k],high=a.hi[k]-b.lo[k];
    if(Math.abs(v[k])<1e-12){if(low>=0||high<=0)return false;continue}
    const s=low/v[k],t=high/v[k];
    from=Math.max(from,Math.min(s,t));to=Math.min(to,Math.max(s,t));
    if(from>=to)return false;
  }
  return true;
}
/**
 * The opened parts laid on a table that faces the reader. Three moves, none of which lets boxes meet: apart in depth,
 * keeping their order, until those whose ways cross lie in layers of their own; across to their places; and into one
 * plane, where no two overlap on screen.
 */
function table(items,ends,frame,aspect,gap){
  const list=clusters(items.map((item,i)=>{
    const spans=frame.map(axis=>extent(item.box,ends[i],axis));
    return {lo:spans.map(span=>span[0]),hi:spans.map(span=>span[1])};
  })).sort((a,b)=>a.lo[0]+a.hi[0]-b.lo[0]-b.hi[0]);
  const widest=Math.max(...list.map(item=>item.hi[0]-item.lo[0]));
  const all=list.reduce((sum,item)=>sum+item.hi[0]-item.lo[0]+gap,-gap);
  let best=null;
  for(let n=0;n<=40;n++){
    const made=shelves(list,widest*(Math.max(1,all/widest))**(n/40),gap),score=Math.min(aspect/made.wide,1/made.high);
    if(!best||score>best.score)best={...made,score};
  }
  const centre=[0,1,2].map(k=>(Math.min(...list.map(item=>item.lo[k]))+Math.max(...list.map(item=>item.hi[k])))/2);
  let top=centre[1]+best.high/2;
  for(const row of best.rows){
    let left=centre[0]-row.w/2;
    for(const column of row.columns){
      let high=top-(row.h-column.h)/2;
      for(const item of column.items){
        item.move=[left+column.w/2-(item.lo[0]+item.hi[0])/2,high-(item.hi[1]-item.lo[1])/2-(item.lo[1]+item.hi[1])/2];
        high-=item.hi[1]-item.lo[1]+gap;
      }
      left+=column.w+gap;
    }
    top-=row.h+gap*1.5;
  }
  const deep=[...list].sort((a,b)=>a.lo[2]+a.hi[2]-b.lo[2]-b.hi[2]);
  deep.forEach((item,i)=>{
    item.lift=0;
    for(let j=0;j<i;j++){
      const other=deep[j];
      if(cross(other,item,[item.move[0]-other.move[0],item.move[1]-other.move[1]]))item.lift=Math.max(item.lift,other.hi[2]+other.lift+gap*.2-item.lo[2]);
    }
  });
  const middle=deep.reduce((most,item)=>Math.max(most,item.lift),0)/2;
  const moves=[0,1,2].map(()=>items.map(()=>[0,0,0]));
  for(const item of list)for(const i of item.parts)for(let k=0;k<3;k++){
    const lift=item.lift-middle,back=centre[2]-(item.lo[2]+item.hi[2])/2-lift;
    moves[0][i][k]=frame[2][k]*lift;
    moves[1][i][k]=frame[0][k]*item.move[0]+frame[1][k]*item.move[1];
    moves[2][i][k]=frame[2][k]*back;
  }
  return {moves,rows:best.rows.length};
}

/** The share of the parts' screen areas that lies under other parts. */
function covered(items,offsets,right,up){
  const spans=items.map((item,i)=>[extent(item.box,offsets[i],right),extent(item.box,offsets[i],up)]).sort((a,b)=>a[0][0]-b[0][0]);
  let over=0,all=0;
  spans.forEach(([x,y],i)=>{
    all+=(x[1]-x[0])*(y[1]-y[0]);
    for(let j=i+1;j<spans.length&&spans[j][0][0]<x[1];j++){
      const [u,v]=spans[j];
      over+=Math.max(0,Math.min(x[1],u[1])-u[0])*Math.max(0,Math.min(y[1],v[1])-Math.max(y[0],v[0]));
    }
  });
  return all?Math.min(1,over/all):0;
}

/**
 * The opened queue broken into rows like text, while it opens. Where all to the left of a place along A have, from
 * some time on, no extent along A in common with all to the right of it, the right side may drop a row from then on:
 * nothing on one side can meet anything on the other. Once rows lie in strips of their own, each moves back along A.
 * ways: per plan time (0…1 in equal steps) the offset of every part. Returns a function of each part and plan time.
 */
function wrapping(items,ways,A,sign,up,gap){
  const last=ways.length-1,count=items.length;
  const along=(i,n)=>{
    const a=sign*(items[i].box.min[A]+ways[n][i][A]),b=sign*(items[i].box.max[A]+ways[n][i][A]);
    return a<b?[a,b]:[b,a];
  };
  const order=items.map((_,i)=>i).sort((i,j)=>along(i,last)[0]-along(j,last)[0]);
  // From which time each place in the order parts the two sides for good (more than last: never).
  const since=new Array(count+1).fill(last+1);
  const apart=new Array(count).fill(0).map(()=>[]);
  for(let n=0;n<=last;n++){
    const right=new Array(count+1).fill(Infinity);
    for(let c=count-1;c>=0;c--)right[c]=Math.min(right[c+1],along(order[c],n)[0]);
    let left=-Infinity;
    for(let c=1;c<count;c++){
      left=Math.max(left,along(order[c-1],n)[1]);
      if(left>right[c]+1e-9)since[c]=last+1;else if(since[c]>last)since[c]=n;
    }
  }
  const from=order.map(i=>along(i,last)[0]),to=order.map(i=>along(i,last)[1]);
  /** At most rows rows, the longest as short as possible, broken only where the sides have parted by latest. */
  return (rows,latest)=>{
    const places=[0];
    for(let c=1;c<count;c++)if(since[c]<=latest*last)places.push(c);
    places.push(count);
    const wide=(a,b)=>{let most=-Infinity;for(let c=places[a];c<places[b];c++)most=Math.max(most,to[c]);return most-from[places[a]]};
    let best=places.map((_,b)=>b?wide(0,b):0);
    const cut=[];
    for(let r=1;r<rows;r++){
      const next=best.slice(),chosen=new Array(places.length).fill(-1);
      for(let b=2;b<places.length;b++)for(let a=1;a<b;a++){
        const worst=Math.max(best[a],wide(a,b));
        if(worst<next[b]){next[b]=worst;chosen[b]=a}
      }
      best=next;cut.push(chosen);
    }
    const breaks=[];
    for(let r=cut.length-1,b=places.length-1;r>=0;r--)if(cut[r][b]>=0){b=cut[r][b];breaks.unshift(places[b])}
    if(!breaks.length)return null;
    const edges=[0,...breaks,count],members=edges.slice(1).map((end,r)=>order.slice(edges[r],end));
    const first=Math.min(...breaks.map(c=>since[c]));
    const bands=members.map(list=>{
      let low=Infinity,high=-Infinity;
      for(let n=first;n<=last;n++)for(const i of list){
        const [a,b]=extent(items[i].box,ways[n][i],up);
        low=Math.min(low,a);high=Math.max(high,b);
      }
      return [low,high];
    });
    const drops=[0],when=[0];
    for(let r=1;r<members.length;r++){
      drops.push(bands[r-1][0]+drops[r-1]-gap*1.6-bands[r][1]);
      when.push(since[edges[r]]/last);
    }
    const middle=drops.reduce((sum,drop)=>sum+drop,0)/drops.length,starts=members.map((_,r)=>from[edges[r]]);
    const moves=items.map(()=>null);
    members.forEach((list,r)=>{
      // A row lies under each break before it; it goes back along A when the last of them has been made.
      const ready=Math.max(0,...when.slice(1,r+1)),steps=[];
      for(let b=1;b<=r;b++){
        const at=Math.min(.86,when[b]);
        steps.push({by:drops[b]-drops[b-1],a:at,b:at+.07});
      }
      const at=Math.min(.86,ready)+.07;
      for(const i of list)moves[i]={steps,back:starts[0]-starts[r],a:at,b:Math.min(1,at+.07)};
    });
    const move=(i,t,out)=>{
      const own=moves[i];
      for(const step of own.steps){
        const k=ramp(t,step.a,step.b)*step.by;
        for(let c=0;c<3;c++)out[c]+=up[c]*k;
      }
      out[A]+=sign*own.back*ramp(t,own.a,own.b);
      for(let c=0;c<3;c++)out[c]-=up[c]*middle*ramp(t,when[1],when[1]+.14);
      return out;
    };
    return {move,rows:members.length,latest:Math.max(...when)};
  };
}

/**
 * The show of a plan. Returns {fold, rows, offset(i,v,out), angle(v)->{yaw,tip}, size(v)->[width,height]}.
 * still: parts that do not take part (surroundings); with any, nothing is folded.
 */
export function createShow(items,{view,aspect=1.5,still=false}={}){
  const ends=items.map(item=>offsetAt(item.legs,1));
  const sizes=items.map(item=>Math.max(...[0,1,2].map(k=>item.box.max[k]-item.box.min[k]))).sort((a,b)=>a-b);
  const gap=items.length?clamp(sizes[sizes.length>>1]*.3,sizes.at(-1)*.02,sizes.at(-1)*.06):0;
  const fit=([w,h])=>Math.min(aspect/(w||1),1/(h||1));
  const [across,upward]=basis(view.yaw,view.pitch),spot=[0,0,0];
  const time=timeline(items,t=>{
    const [w,h]=screenSize(items,items.map(item=>offsetAt(item.legs,t,spot).slice()),across,upward);
    return Math.max(w/aspect,h);
  });
  let best={yaw:view.yaw,tip:0,score:0,rows:1,moves:null,wrap:null};
  if(items.length){
    const [right,up]=basis(view.yaw,view.pitch);
    // What lies under other parts cannot be read: it counts against an arrangement.
    const worth=(offsets,right,up)=>fit(screenSize(items,offsets,right,up))/(1+2.5*covered(items,offsets,right,up));
    best.score=worth(ends,right,up);
    if(!still&&items.length>3){
      const ways=Array.from({length:101},(_,n)=>items.map(item=>offsetAt(item.legs,n/100)));
      for(let axis=0;axis<3;axis++){
        const {yaw,tip,A}=facing(axis,view),frame=basis(yaw,view.pitch,tip);
        // Rows that form while the parts leave are preferred; a table laid afterwards has to be much clearer.
        const wrap=wrapping(items,ways,axis,A[axis],frame[1],gap);
        for(let rows=2;rows<=5;rows++)for(const latest of [.5,.65,.8,1]){
          const made=wrap(rows,latest);
          if(!made)continue;
          const placed=ends.map((end,i)=>made.move(i,1,end.slice()));
          const score=worth(placed,frame[0],frame[1])*(1.1-.25*made.latest)/1.08;
          if(score>best.score)best={yaw,tip,score,rows:made.rows,moves:null,wrap:made.move};
        }
        const made=table(items,ends,frame,aspect,gap);
        const placed=ends.map((end,i)=>end.map((x,k)=>x+made.moves[0][i][k]+made.moves[1][i][k]+made.moves[2][i][k]));
        const score=worth(placed,frame[0],frame[1])/1.15;
        if(score>best.score)best={yaw,tip,score,rows:made.rows,moves:made.moves,wrap:null};
      }
    }
  }
  const fold=Boolean(best.moves||best.wrap),stops=best.moves?[.34,.42,.88,1]:[1];
  function offset(i,v,out=[0,0,0]){
    const t=time(clamp(v/stops[0],0,1));
    offsetAt(items[i].legs,t,out);
    if(best.wrap)best.wrap(i,t,out);
    if(best.moves)for(let m=0;m<3;m++){
      const share=ramp(v,stops[m],stops[m+1]);
      for(let k=0;k<3;k++)out[k]+=best.moves[m][i][k]*share;
    }
    return out;
  }
  const angle=v=>{const t=ramp(v,0,.45);return {yaw:view.yaw+turn(view.yaw,best.yaw)*t,tip:best.tip*t}};
  const size=v=>{
    const {yaw,tip}=angle(v),[right,up]=basis(yaw,view.pitch,tip),out=[0,0,0];
    return screenSize(items,items.map((item,i)=>offset(i,v,out).slice()),right,up);
  };
  // How much there is to see on the way, in lengths of the opened model: a show of it takes longer the more there is.
  const [w,h]=items.length?screenSize(items,ends,across,upward):[1,1],work=(time.way||0)/Math.max(w,h,1e-9)+(best.moves?1.2:0);
  return {fold,rows:best.rows,wrapped:Boolean(best.wrap),work,offset,angle,size};
}
