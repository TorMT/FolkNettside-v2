// A globe of dots with the places on it, drawn on a plain canvas: no 3D library is needed for a ball.
const RAD=Math.PI/180;
const unit=(lat,lon)=>{const a=lat*RAD,b=lon*RAD,c=Math.cos(a);return [c*Math.sin(b),Math.sin(a),c*Math.cos(b)]};
/** Where a point of the globe is when the middle of the picture is at lat, lon. z is towards the eye. */
export function turn([x,y,z],lat,lon){
  const cb=Math.cos(lon*RAD),sb=Math.sin(lon*RAD),ca=Math.cos(lat*RAD),sa=Math.sin(lat*RAD);
  const right=x*cb-z*sb,deep=x*sb+z*cb;
  return [right,y*ca-deep*sa,y*sa+deep*ca];
}
/** The short way round from one longitude to another. */
export const shortWay=(from,to)=>((to-from+540)%360+360)%360-180;

export function createGlobe(canvas,{land,places,onPick=()=>{},reduced=false,view=null}){
  const ctx=canvas.getContext("2d"),dots=[];
  for(let i=0;i<land.length;i+=2)dots.push(unit(land[i]/10,land[i+1]/10));
  const marks=places.map(place=>({...place,at:unit(place.lat,place.lon)}));
  let {lat,lon}=view||{lat:28,lon:8},goal=null,chosen="",shown=null,best=new Set(),frame=0,last=0,visible=true,stopped=false,held=null,size=[0,0],hits=[],rest=0;
  const css=name=>getComputedStyle(canvas).getPropertyValue(name).trim();
  let ink,soft,accent,ground;
  function colours(){ink=css("--ink")||"#fff";soft=css("--ink-3")||"#789";accent=css("--accent")||"#6cf";ground=css("--ground-portfolio")||"#07090c"}

  function paint(){
    const [w,h]=size,r=Math.min(w,h)/2-16,cx=w/2,cy=h/2;if(r<20)return;
    ctx.clearRect(0,0,w,h);
    const glow=ctx.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);
    ctx.globalAlpha=.1;glow.addColorStop(0,ink);glow.addColorStop(1,"transparent");ctx.fillStyle=glow;
    ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
    ctx.globalAlpha=.35;ctx.strokeStyle=soft;ctx.lineWidth=1;ctx.stroke();
    const dot=Math.max(1,r/190);ctx.fillStyle=ink;
    for(const point of dots){
      const [x,y,z]=turn(point,lat,lon);if(z<=.02)continue;
      ctx.globalAlpha=.2+.62*z;ctx.fillRect(cx+x*r-dot/2,cy-y*r-dot/2,dot,dot);
    }
    ctx.globalAlpha=1;hits=[];
    const near=marks.map(mark=>({mark,p:turn(mark.at,lat,lon)})).filter(({p})=>p[2]>.08).sort((a,b)=>a.p[2]-b.p[2]);
    for(const {mark,p} of near){
      const x=cx+p[0]*r,y=cy-p[1]*r,on=!shown||shown.has(mark.id),main=mark.id===chosen;
      if(on)hits.push({id:mark.id,x,y});
      ctx.globalAlpha=(on?1:.25)*Math.min(1,p[2]*4);
      ctx.beginPath();ctx.arc(x,y,main||best.has(mark.id)?7:4.5,0,7);ctx.fillStyle=accent;ctx.fill();
      if(main){ctx.beginPath();ctx.arc(x,y,12,0,7);ctx.strokeStyle=accent;ctx.lineWidth=1.5;ctx.stroke()}
    }
    // Names: the chosen place first, then those nearest the middle, as long as there is room.
    ctx.font=`600 13px ${getComputedStyle(canvas).fontFamily}`;ctx.textBaseline="middle";ctx.lineJoin="round";
    const taken=[];
    for(const {mark,p} of [...near].sort((a,b)=>(b.mark.id===chosen)-(a.mark.id===chosen)||best.has(b.mark.id)-best.has(a.mark.id)||b.p[2]-a.p[2])){
      if(shown&&!shown.has(mark.id)||p[2]<.35&&mark.id!==chosen)continue;
      const wide=ctx.measureText(mark.city).width,x0=cx+p[0]*r,y=cy-p[1]*r,x=x0+14+wide>w-4?x0-14-wide:x0+14;
      const box=[x-4,y-10,x+wide+4,y+10];
      if(taken.some(other=>box[0]<other[2]&&box[2]>other[0]&&box[1]<other[3]&&box[3]>other[1]))continue;
      taken.push(box);ctx.globalAlpha=1;ctx.strokeStyle=ground;ctx.lineWidth=4;ctx.strokeText(mark.city,x,y);ctx.fillStyle=ink;ctx.fillText(mark.city,x,y);
    }
    ctx.globalAlpha=1;
  }

  function step(now){
    frame=0;if(stopped||!visible)return;
    const dt=Math.min(.05,(now-last)/1000||0);last=now;let more=false;
    if(goal&&!held){
      const ease=1-Math.exp(-dt*5),dLon=shortWay(lon,goal.lon),dLat=goal.lat-lat;
      if(Math.abs(dLon)+Math.abs(dLat)<.05){({lat,lon}=goal);goal=null}else{lon+=dLon*ease;lat+=dLat*ease;more=true}
    }else if(!held&&!chosen&&!reduced&&now>rest){lon+=dt*4;more=true}
    paint();
    if(more||!held&&!chosen&&!reduced)wake();
  }
  const wake=()=>{if(!frame&&!stopped&&visible)frame=requestAnimationFrame(step)};

  const resize=new ResizeObserver(()=>{
    const box=canvas.getBoundingClientRect(),scale=Math.min(2,devicePixelRatio||1);
    size=[box.width,box.height];canvas.width=Math.round(box.width*scale);canvas.height=Math.round(box.height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);colours();paint();
  });
  resize.observe(canvas);
  const seen=new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;last=performance.now();wake()});
  seen.observe(canvas);
  const theme=new MutationObserver(()=>{colours();paint()});
  theme.observe(document.documentElement,{attributes:true,attributeFilter:["data-mode","data-accent","data-theme","style"]});

  const spot=event=>{const box=canvas.getBoundingClientRect();return [event.clientX-box.left,event.clientY-box.top]};
  const at=event=>{const [x,y]=spot(event);let best=null,far=24;for(const hit of hits){const d=Math.hypot(hit.x-x,hit.y-y);if(d<far){far=d;best=hit}}return best};
  canvas.addEventListener("pointerdown",event=>{if(event.button)return;held={x:event.clientX,y:event.clientY,lat,lon,moved:false};canvas.setPointerCapture?.(event.pointerId)});
  canvas.addEventListener("pointermove",event=>{
    if(!held){canvas.style.cursor=at(event)?"pointer":"grab";return}
    const dx=event.clientX-held.x,dy=event.clientY-held.y;
    if(!held.moved&&Math.hypot(dx,dy)<6)return;
    held.moved=true;goal=null;const pace=90/(Math.min(...size)/2);
    lon=held.lon-dx*pace;lat=Math.max(-75,Math.min(75,held.lat+dy*pace));wake();
  });
  const drop=event=>{
    if(!held)return;const tapped=!held.moved&&event.type==="pointerup";held=null;rest=performance.now()+4000;
    const hit=tapped&&at(event);if(hit)onPick(hit.id);wake();
  };
  for(const type of ["pointerup","pointercancel"])canvas.addEventListener(type,drop);

  return {
    /** Turn to a place, or let the globe go on by itself. */
    show(id){
      chosen=id||"";const mark=marks.find(item=>item.id===chosen);
      if(mark){const to={lat:Math.max(-50,Math.min(50,mark.lat)),lon:mark.lon};if(reduced){({lat,lon}=to);paint()}else goal=to}
      last=performance.now();if(reduced)paint();wake();
    },
    /** Dim the places that do not match, and make the best ones larger. */
    only(ids,top=[]){shown=ids?new Set(ids):null;best=new Set(top);paint();wake()},
    view:()=>({lat,lon}),
    stop(){stopped=true;cancelAnimationFrame(frame);resize.disconnect();seen.disconnect();theme.disconnect()}
  };
}
