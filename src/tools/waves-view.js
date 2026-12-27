/** Canvas drawings for the waves tool: the moving water and the response charts. Colours come from the page variables. */
import {depthFactors,dlf} from "./waves-core.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";
import {num} from "./waves-format.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0";

const TAU=2*Math.PI,FONT="13px system-ui,sans-serif";
const css=(name,fallback)=>getComputedStyle(document.documentElement).getPropertyValue(name).trim()||fallback;

function surface(canvas,draw){
  const context=canvas.getContext("2d");
  const paint=()=>{
    const {width,height}=canvas.getBoundingClientRect();
    if(!width||!height)return;
    const ratio=Math.min(devicePixelRatio||1,2),w=Math.round(width*ratio),h=Math.round(height*ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    context.setTransform(ratio,0,0,ratio,0,0);
    context.clearRect(0,0,width,height);
    context.font=FONT;
    draw(context,width,height);
  };
  const resize=new ResizeObserver(paint);resize.observe(canvas);
  const theme=new MutationObserver(paint);theme.observe(document.documentElement,{attributes:true});
  return {paint,dispose(){resize.disconnect();theme.disconnect()}};
}

/** How the water is drawn: one scale sideways, and the factors used for depth and movement. */
export function sceneScales(wave,width,height){
  const narrow=width<520,lengths=narrow?1.1:1.5,left=14,plot=width-2*left;
  const sx=plot/(lengths*wave.wavelength),top=Math.round(height*.3),room=height-top-22;
  const shown=Math.min(wave.depth,.6*wave.wavelength);
  // Shallow water is stretched to fill the picture, so that the paths can be seen.
  const depthPx=Math.max(.85*room,Math.min(room,shown*sx));
  const wide=depthFactors(wave.k,wave.depth,0).horizontal;
  const amplitudePx=Math.max(wave.amplitude*sx,Math.min(22,.045*plot/wide,.3*depthPx));
  return {lengths,left,plot,sx,top,shown,depthPx,scale:amplitudePx/wave.amplitude,
    bottom:wave.depth<=.6*wave.wavelength,exaggeration:amplitudePx/wave.amplitude/sx,stretch:depthPx/shown/sx};
}
export function sceneCaption(wave,scales){
  const times=value=>num(value,value<10?2:3);
  const parts=[scales.exaggeration<1.05?"Bølgehøyden har samme målestokk som lengden.":"Bølgehøyden og partikkelbanene er tegnet "+times(scales.exaggeration)+" ganger større enn lengden."];
  if(Math.abs(scales.stretch-1)>.05)parts.push("Dybden er "+(scales.stretch>1?"strukket "+times(scales.stretch):"presset sammen "+times(1/scales.stretch))+" ganger.");
  const speed=wave.period/visualPeriod(wave.period);
  parts.push(Math.abs(speed-1)<1e-9?"Tiden går i sann fart.":speed<1?"Vist "+times(1/speed)+" ganger saktere.":"Vist "+times(speed)+" ganger raskere.");
  return parts.join(" ");
}
const visualPeriod=period=>Math.max(1.5,Math.min(30,period));

export function mountWaveScene(canvas,{onCaption}={}){
  let wave=null,playing=false,visible=true,frame=0,last=0,phase=0,caption="";
  const view=surface(canvas,(c,width,height)=>{
    if(!wave)return;
    const s=sceneScales(wave,width,height),{k,depth,amplitude:a}=wave;
    const ink=css("--ink","#fff"),muted=css("--ink-3","#aaa"),line=css("--line-strong","#555"),accent=css("--accent","#ffb27a");
    const text=sceneCaption(wave,s);
    if(text!==caption){caption=text;onCaption?.(text)}
    const X=x=>s.left+x*s.sx,Y=z=>s.top-z/s.shown*s.depthPx;
    const eta=x=>s.top-a*s.scale*Math.cos(k*x-phase),span=s.lengths*wave.wavelength,end=(width)/s.sx;
    c.beginPath();
    for(let px=0;px<=width+4;px+=4){const x=(px-s.left)/s.sx;px?c.lineTo(px,eta(x)):c.moveTo(px,eta(x))}
    c.save();c.lineTo(width+4,s.bottom?Y(-depth):height);c.lineTo(0,s.bottom?Y(-depth):height);c.closePath();
    c.globalAlpha=.16;c.fillStyle="#3f8fd2";c.fill();c.restore();
    c.beginPath();
    for(let px=0;px<=width+4;px+=3){const x=(px-s.left)/s.sx;px?c.lineTo(px,eta(x)):c.moveTo(px,eta(x))}
    c.strokeStyle=ink;c.lineWidth=2;c.stroke();
    c.lineWidth=1;c.strokeStyle=line;c.setLineDash([4,5]);
    c.beginPath();c.moveTo(0,s.top);c.lineTo(Math.min(width,X(end)),s.top);c.stroke();c.setLineDash([]);

    // Particle paths and the particles on them.
    const rows=[0,-.22,-.47,-.72].map(part=>part*s.shown);
    if(s.bottom)rows.push(-s.shown);
    const columns=Math.round(s.lengths*4);
    for(const z of rows){
      const f=depthFactors(k,depth,z),rx=a*f.horizontal*s.scale,ry=a*f.vertical*s.scale;
      for(let i=0;i<columns;i++){
        const x=(i+.5)*span/columns,theta=k*x-phase;
        c.strokeStyle=line;c.beginPath();c.ellipse(X(x),Y(z),Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);c.stroke();
        c.fillStyle=accent;c.beginPath();c.arc(X(x)-rx*Math.sin(theta),Y(z)-ry*Math.cos(theta),3.5,0,TAU);c.fill();
      }
    }
    if(s.bottom){
      const y=Y(-depth)+4;
      c.strokeStyle=muted;c.beginPath();c.moveTo(0,y);c.lineTo(width,y);c.stroke();
      for(let px=0;px<width;px+=14){c.beginPath();c.moveTo(px+7,y);c.lineTo(px,y+7);c.stroke()}
    }
    c.fillStyle=muted;c.textBaseline="bottom";c.textAlign="right";
    c.fillText(!Number.isFinite(depth)?"Dypt vann":s.bottom?"d = "+num(depth)+" m":"Bunnen ligger "+num(depth)+" m ned",width-8,height-(s.bottom?height-Y(-depth)+1:6));
    if(wave.z<0&&-wave.z<=s.shown){
      const y=Y(wave.z);
      c.strokeStyle=accent;c.setLineDash([7,5]);c.beginPath();c.moveTo(0,y);c.lineTo(width,y);c.stroke();c.setLineDash([]);
      c.textAlign="left";c.fillStyle=ink;c.fillText("z = "+num(wave.z).replace("-","−")+" m",8,y-4);
    }
    // One wavelength, measured at the top.
    const y=18,x0=X(0),x1=X(wave.wavelength);
    c.strokeStyle=muted;c.beginPath();
    c.moveTo(x0,y-6);c.lineTo(x0,y+6);c.moveTo(x0,y);c.lineTo(x1,y);c.moveTo(x1,y-6);c.lineTo(x1,y+6);c.stroke();
    c.textAlign="center";c.textBaseline="top";c.fillStyle=ink;c.fillText("λ = "+num(wave.wavelength)+" m",(x0+x1)/2,y+6);
    c.textAlign="right";c.textBaseline="middle";c.fillStyle=muted;
    if(x1<width-24-c.measureText("bølgene går →").width)c.fillText("bølgene går →",width-8,y);
  });
  const tick=now=>{
    frame=0;
    if(!canvas.isConnected||!playing||!visible||!wave)return;
    if(last)phase=(phase+TAU*Math.min(.1,(now-last)/1000)/visualPeriod(wave.period))%TAU;
    last=now;view.paint();
    frame=requestAnimationFrame(tick);
  };
  const run=()=>{cancelAnimationFrame(frame);frame=0;last=0;if(playing&&visible&&wave)frame=requestAnimationFrame(tick)};
  const watch=new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;run()});
  watch.observe(canvas);
  return {
    set(next){wave=next;view.paint();if(!frame)run()},
    setPlaying(next){playing=next;run()},
    dispose(){playing=false;cancelAnimationFrame(frame);watch.disconnect();view.dispose()}
  };
}

/* ---------- Charts ---------- */
function ticks(min,max,count){
  const raw=(max-min)/count,power=10**Math.floor(Math.log10(raw)),step=power*[1,2,2.5,5,10].find(m=>m*power>=raw);
  const list=[];
  for(let v=Math.ceil(min/step-1e-9)*step;v<=max+step*1e-9;v+=step)list.push(Math.abs(v)<step*1e-6?0:v);
  return list;
}
/** spec: {x:[min,max], y:[min,max], xLabel, yLabel, series:[{points,color,width,dash}], labels:[{x,y,text,color}], point, vertical} */
export function mountChart(canvas){
  let spec=null;
  const view=surface(canvas,(c,width,height)=>{
    if(!spec)return;
    const pad={left:54,right:14,top:30,bottom:44},[xmin,xmax]=spec.x,[ymin,ymax]=spec.y;
    const X=x=>pad.left+(x-xmin)/(xmax-xmin)*(width-pad.left-pad.right);
    const Y=y=>height-pad.bottom-(y-ymin)/(ymax-ymin)*(height-pad.top-pad.bottom);
    const ink=css("--ink","#fff"),muted=css("--ink-2","#ccc"),line=css("--line","#333"),strong=css("--line-strong","#555");
    const colour=name=>css(name,"#888");
    c.lineWidth=1;c.textAlign="center";c.textBaseline="top";
    for(const x of ticks(xmin,xmax,width<520?4:8)){
      c.strokeStyle=line;c.beginPath();c.moveTo(X(x),pad.top);c.lineTo(X(x),height-pad.bottom);c.stroke();
      c.fillStyle=muted;c.fillText(num(x,6),X(x),height-pad.bottom+7);
    }
    c.textAlign="right";c.textBaseline="middle";
    for(const y of ticks(ymin,ymax,5)){
      c.strokeStyle=y===0?strong:line;c.beginPath();c.moveTo(pad.left,Y(y));c.lineTo(width-pad.right,Y(y));c.stroke();
      c.fillStyle=muted;c.fillText(num(y,6),pad.left-7,Y(y));
    }
    c.fillStyle=ink;c.textAlign="center";c.textBaseline="bottom";c.fillText(spec.xLabel,(pad.left+width-pad.right)/2,height-3);
    c.textAlign="left";c.textBaseline="top";c.fillText(spec.yLabel,8,6);
    c.save();c.beginPath();c.rect(pad.left,pad.top,width-pad.left-pad.right,height-pad.top-pad.bottom);c.clip();
    if(spec.vertical!==undefined){
      c.strokeStyle=strong;c.setLineDash([3,4]);c.beginPath();c.moveTo(X(spec.vertical),pad.top);c.lineTo(X(spec.vertical),height-pad.bottom);c.stroke();
    }
    for(const series of spec.series){
      c.strokeStyle=colour(series.color);c.lineWidth=series.width||1.5;c.setLineDash(series.dash||[]);c.beginPath();
      series.points.forEach(([x,y],i)=>{const py=Y(Math.max(ymin-(ymax-ymin),Math.min(ymax+(ymax-ymin),y)));i?c.lineTo(X(x),py):c.moveTo(X(x),py)});
      c.stroke();
    }
    c.setLineDash([]);c.restore();
    c.textAlign="left";c.textBaseline="middle";
    for(const label of spec.labels||[]){c.fillStyle=colour(label.color);c.fillText(label.text,X(label.x)+7,Math.max(pad.top+8,Y(label.y)))}
    if(spec.point){
      const x=X(spec.point.x),y=Y(Math.max(ymin,Math.min(ymax,spec.point.y)));
      c.fillStyle=colour("--accent");c.beginPath();c.arc(x,y,5.5,0,TAU);c.fill();
      c.strokeStyle=ink;c.lineWidth=1.5;c.stroke();
    }
  });
  return {set(next){spec=next;view.paint()},dispose:view.dispose};
}

/** DLF against β for a few damping ratios, the present one in the accent colour. */
export function dlfSpec(beta,xi,factor){
  const xmax=Math.max(3,Math.ceil(beta*1.15));
  const peak=xi>0&&xi<Math.SQRT1_2?1/(2*xi*Math.sqrt(1-xi*xi)):xi===0?Infinity:1;
  const ymax=Math.min(Math.max(6,Math.ceil(Math.min(peak,30)*1.08)),Math.max(6,Math.ceil(Number.isFinite(factor)?factor*1.1:12)));
  const curve=ratio=>Array.from({length:601},(_,i)=>{const x=xmax*i/600;return [x,Math.min(1e6,dlf(x,ratio))]});
  const others=[.05,.1,.2,.5].filter(ratio=>Math.abs(ratio-xi)>.012);
  // Labels sit at the value on resonance; those that would collide are left out.
  const labels=[];
  for(const ratio of others){
    const y=Math.min(ymax,1/(2*ratio));
    if(labels.every(label=>Math.abs(label.y-y)>ymax*.07))labels.push({x:1,y,text:"ξ = "+num(ratio),color:"--ink-3"});
  }
  return {x:[0,xmax],y:[0,ymax],xLabel:"β = ω/ω₀",yLabel:"DLF",vertical:1,
    series:[...others.map(ratio=>({points:curve(ratio),color:"--ink-3",width:1})),{points:curve(xi),color:"--accent",width:2.5}],
    labels,
    point:{x:beta,y:Number.isFinite(factor)?factor:ymax}};
}
