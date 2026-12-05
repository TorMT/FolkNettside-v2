/* V11 visual adapter: authoritative combat is never rolled again. Browser global + CommonJS test support. */
(function(root){
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const snapshot=c=>({hp:c.hp,maxHp:c.base.hp,status:c.status||null,confusion:c.confusion||0,stages:{...c.stages}});
 const copy=s=>({...s,stages:{...s.stages}});
 function timeline(beforeA,beforeD,afterA,afterD,ev,meta={},speed=1){
   speed=[1,2,3].includes(speed)?speed:1;
   const dur=Math.max(1,Number(meta.durationMs)||420), valid=(meta.hitAt||[]).filter(Number.isFinite).map(t=>clamp(t,0,dur)).sort((a,b)=>a-b);
   const hits=(ev.hits||[]).filter(n=>Number.isFinite(n)&&n>0), points=[];
   const marker=i=>valid[i]??(valid.length?Math.min(dur,valid[valid.length-1]+i*80):dur*.5);
   let dh=beforeD.hp;
   if(!ev.miss&&!ev.immune&&!ev.blocked){
     const amounts=hits.length?hits:beforeD.hp>afterD.hp?[beforeD.hp-afterD.hp]:[];
     amounts.forEach((n,i)=>{dh=Math.max(afterD.hp,dh-n);points.push({at:marker(i),side:'d',hp:dh,kind:'hit'});});
   }
   const last=points.length?points[points.length-1].at:marker(0);
   // Status and non-damage state become visible with the actual effect, not on move announcement.
   points.push({at:last,side:'d',state:afterD,kind:'state'});
   points.push({at:Math.min(dur,last+(ev.recoil||ev.healed?100:0)),side:'a',state:afterA,kind:ev.recoil?'recoil':ev.healed?'heal':'state'});
   if(ev.confused&&ev.selfDamage) points.push({at:marker(0),side:'a',hp:afterA.hp,kind:'selfDamage'});
   points.sort((a,b)=>a.at-b.at);
   return {duration:dur/speed,points:points.map(p=>({...p,at:p.at/speed})),beforeA:copy(beforeA),beforeD:copy(beforeD),afterA:copy(afterA),afterD:copy(afterD)};
 }
 function sample(tl,t){
   const a=copy(tl.beforeA),d=copy(tl.beforeD);const duration=tl.duration;
   for(const p of tl.points){if(t<p.at)break;const s=p.side==='a'?a:d;if(p.state)Object.assign(s,copy(p.state));if(p.hp!=null)s.hp=p.hp;}
   if(t>=duration){Object.assign(a,copy(tl.afterA));Object.assign(d,copy(tl.afterD));}
   return {a,d};
 }
 // Stateful HUD interpolation in elapsed milliseconds; no frame-rate-dependent multiplier.
 function display(side,now){const goal=side.v11Visual||snapshot(side.c);const hp=goal.hp;if(!side.v11Bar||side.v11Bar.mon!==side.mon){side.v11Bar={mon:side.mon,from:hp,to:hp,start:now,duration:0};}
   let b=side.v11Bar;const at=()=>b.duration?b.from+(b.to-b.from)*clamp((now-b.start)/b.duration,0,1):b.to;
   if(b.to!==hp){const from=at(),duration=clamp(160+Math.abs(from-hp)/Math.max(1,goal.maxHp)*250,160,410)/(side.v11Speed||1);b=side.v11Bar={mon:side.mon,from,to:hp,start:now,duration};}
   return {...goal,hp:side.v11Instant?hp:at()};
 }
 function hold(side){side.v11Visual=snapshot(side.c);return side.v11Visual;}
 function release(side){side.v11Visual=null;}
 function setSample(a,d,tl,t){const p=sample(tl,t);a.v11Visual=p.a;d.v11Visual=p.d;}
 function settle(side){side.v11Visual=snapshot(side.c);}
 function stateEffects(before,after,ev={}){const list=[];if(ev.paralyzed)list.push('paralysis');if(ev.frozen)list.push('frost');if(ev.asleep)list.push('sleep');if(ev.confused)list.push('confusion');if(ev.flinch&&!ev.damage)list.push('flinch');if(before.status!==after.status){if(after.status)list.push(after.status);else if(before.status)list.push('cure');}if(!before.confusion&&after.confusion)list.push('confusion');return [...new Set(list)];}
 root.V11Presentation={snapshot,timeline,sample,display,hold,release,setSample,settle,stateEffects};
 if(typeof module!=='undefined')module.exports=root.V11Presentation;
})(globalThis);
