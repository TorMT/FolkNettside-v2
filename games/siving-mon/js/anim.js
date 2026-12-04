/* Presentation-only engine. Combat result is decided by existing authoritative rules. */
(function(g){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const point=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
function frameAt(t,frames,ms,loop=false){const n=Math.max(0,Math.floor(t/ms));return loop?n%frames:Math.min(frames-1,n);}
function movePose(move,t){const p=clamp(t/move.durationMs,0,1), hits=move.hitAt.filter(h=>t>=h), last=hits.length?hits[hits.length-1]:-10000;return {progress:p,actor:move.category==='status'?'idle':p<.85?'attack':'idle',actorTime:t,target:move.targetClip==='hit'&&t-last<240?'hit':'idle',targetTime:t-last,effectFrame:Math.floor(p*7),done:t>=move.durationMs};}
class Renderer{
 constructor(manifest,base='./'){this.data=manifest;this.base=base;this.images=new Map();}
 image(src){if(!this.images.has(src)){let i=new Image();i.src=this.base+src;this.images.set(src,i);}return this.images.get(src);}
 async preload(paths){await Promise.all([...new Set(paths)].map(async p=>{let i=this.image(p);if(i.decode)await i.decode();else if(!i.complete)await new Promise((ok,no)=>{i.onload=ok;i.onerror=no;});if(!i.naturalWidth)throw Error('Missing image '+p);}));}
 draw(ctx,a,x,y,f=0,row=0,scale=1,anchor){let i=this.image(a.src);if(!i.complete||!i.naturalWidth)return false;ctx.imageSmoothingEnabled=false;let w=a.frameWidth,h=a.frameHeight,[ax,ay]=anchor||a.anchor||[w/2,h/2];ctx.drawImage(i,f*w,row*h,w,h,Math.round(x-ax*scale),Math.round(y-ay*scale),w*scale,h*scale);return true;}
 monster(ctx,id,side,x,y,action='idle',t=0,scale=1){let a=this.data.monsters[id][side],c=a.clips[action]||a.clips.idle;return this.draw(ctx,a,x,y,frameAt(t,c.frames,c.frameMs,c.loop),c.row,scale);}
 walker(ctx,id,x,y,dir='down',moving=false,t=0,scale=1){let a=this.data.walkers[id];let f=moving?a.walkSequence[frameAt(t,a.walkSequence.length,a.frameMs,true)]:a.idleFrame;return this.draw(ctx,a,x,y,f,Math.max(0,a.directions.indexOf(dir)),scale);}
 effect(ctx,id,x,y,t=0,scale=1,duration){let a=this.data.effects[id];if(!a)return false;let f=duration?frameAt(t,a.frames,duration/a.frames,a.loop):frameAt(t,a.frames,a.frameMs,a.loop);return this.draw(ctx,a,x,y,f,0,scale);}
 environment(ctx,id,x,y,t=0,scale=1,active=false){let a=this.data.environment[id];if(!a)return false;let f=a.loop||active?frameAt(t,a.frames,a.frameMs,a.loop):0;return this.draw(ctx,a,x,y,f,0,scale,[a.frameWidth/2,a.frameHeight]);}
 event(ctx,id,x,y,t,scale=1){let a=this.data.events[id];if(!a||(!a.loop&&t>a.durationMs))return false;return this.effect(ctx,a.effect,x,y,t,scale,a.durationMs);}
 // Composite sequences use the already determined outcome, and never change game state.
 capture(ctx,actor,target,t,{success=true,item='assets/items/mon_kapsel.png',scale=1}={}){const duration=2100,p=clamp(t/duration,0,1);this.monster(ctx,actor.id,actor.side,actor.x,actor.y,'idle',t,scale);let xy=[target.x,target.y-28*scale],from=[actor.x,actor.y-35*scale];if(p<.32||(!success&&p>.88))this.monster(ctx,target.id,target.side,target.x,target.y,p>.88?'enter':'idle',p>.88?(p-.88)*duration:t,scale);let pos=p<.32?point(from,xy,p/.32):[xy[0]+(p<.85?Math.sin(p*45)*3:0),xy[1]];this.draw(ctx,{src:item,frameWidth:24,frameHeight:24},...pos,0,0,scale);if(p>.24&&p<.45)this.effect(ctx,'capture',...xy,(p-.24)*duration,scale,440);if(p>.85)this.effect(ctx,success?'sparkle':'miss',...xy,(p-.85)*duration,scale,315);return p<1;}
 evolve(ctx,from,to,t,{x=192,y=145,side='front',scale=1}={}){const duration=2200,p=clamp(t/duration,0,1);ctx.save();if(p<.5){ctx.globalAlpha=1-clamp((p-.28)/.22,0,1);this.monster(ctx,from,side,x,y,'idle',t,scale);}else{ctx.globalAlpha=clamp((p-.5)/.2,0,1);this.monster(ctx,to,side,x,y,p>.8?'victory':'enter',(p-.5)*duration,scale);}ctx.restore();if(p>.18&&p<.78)this.effect(ctx,'evolution',x,y-25*scale,(p-.18)*duration,scale*1.5,1320);if(p>.85)this.effect(ctx,'sparkle',x,y-25*scale,(p-.85)*duration,scale,330);return p<1;}
 transition(ctx,t,duration=650){const p=clamp(t/duration,0,1);ctx.save();ctx.fillStyle='#101722';ctx.globalAlpha=1-Math.abs(p*2-1);ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();return p<1;}
 weather(ctx,id,t,width=ctx.canvas.width,height=ctx.canvas.height){let e=this.data.events[id];if(!e)return;ctx.save();ctx.globalAlpha=id==='fog'?.42:.65;for(let y=32;y<height+64;y+=64)for(let x=32;x<width+64;x+=64)this.event(ctx,id,x,y,t+((x+y)%97),1);ctx.restore();}
 battleMove(ctx,id,actor,target,t,{scale=1,outcome='hit'}={}){let m=this.data.moves[id];if(!m)return false;let pose=movePose(m,t),p=pose.progress;let a=[actor.x,actor.y],b=m.target==='self'?a:[target.x,target.y];if(outcome!=='hit'){pose.target='idle';pose.targetTime=0;}this.monster(ctx,actor.id,actor.side,...a,pose.actor,pose.actorTime,scale);if(target!==actor)this.monster(ctx,target.id,target.side,target.x,target.y,pose.target,pose.targetTime,scale);
 let ac=[a[0],a[1]-28*scale],bc=[b[0],b[1]-28*scale];if(outcome==='miss'||outcome==='immune'){if(p>=.4)this.effect(ctx,outcome==='miss'?'miss':'shield',...bc,t-m.durationMs*.4,scale,m.durationMs*.6);return !pose.done;}
 if(m.travel==='projectile'){for(let i=0;i<m.hits;i++){let q=clamp((p-i*.12)/.7,0,1);if(p>=i*.12&&p<=.86+i*.12){let xy=point(ac,bc,q);this.effect(ctx,m.effect,...xy,t-i*m.durationMs*.12,scale,m.durationMs);}}}
 else if(m.travel==='lunge'){this.effect(ctx,m.effect,...bc,t,scale,m.durationMs);}
 else this.effect(ctx,m.effect,...bc,t,scale,m.durationMs);
 return !pose.done;}
}
// Draw every frame until a duration expires. Abort and reduced-motion handling are presentation-only.
function animate(duration,draw,{signal,reducedMotion=false}={}){return new Promise((resolve,reject)=>{if(signal?.aborted){resolve(false);return;}let start,raf;const stop=()=>{cancelAnimationFrame(raf);signal?.removeEventListener('abort',stop);resolve(false);};signal?.addEventListener('abort',stop,{once:true});function tick(now){try{if(start===undefined)start=now;const t=reducedMotion?duration:Math.min(duration,now-start);draw(t);if(t>=duration){signal?.removeEventListener('abort',stop);resolve(true);}else raf=requestAnimationFrame(tick);}catch(e){signal?.removeEventListener('abort',stop);reject(e);}}raf=requestAnimationFrame(tick);});}
// Game owns input lock and authoritative mutation. Commit happens once even with reduced motion.
async function playField(renderer,ctx,id,drawScene,location,validate,commit,opts={}){const f=renderer.data.fields[id];if(!f||!await validate(id))return false;let applied=false;const ok=await animate(f.durationMs,t=>{drawScene(t);renderer.effect(ctx,f.effect,...location,t,1,f.durationMs);if(t>=f.commitAtMs&&!applied){applied=true;commit(id);}},opts);return ok;}
// Actor movement is visual interpolation only. Existing game collision/position code owns tile movement.
function walkPose(from,to,t,duration=180){const p=clamp(t/duration,0,1);return {x:lerp(from.x,to.x,p),y:lerp(from.y,to.y,p),moving:p<1};}
g.SivingAnimationV5={Renderer,frameAt,movePose,walkPose,animate,playField};
})(globalThis);
