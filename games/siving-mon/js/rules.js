// GENERERT av tools/import_pack.py fra pakkens runtime/balance.mjs og runtime/field.mjs (V4-kampregler, V3-feltregler).
// Eneste kilde til skade, status, PP, rekkefølge, angrepsvalg og feltlåser. Ikke rediger for hånd.
// HOOKS er tomme kroker (ingen effekt) som js/held-items.js fyller med V6-holdegjenstandene.
// V11: statusreglene (søvn, frost/søvn i to handlinger) er lagt inn av v11_status() i importøren.
const RULES = (() => {
const HOOKS={damageFactor:()=>1,defenseFactor:()=>1,directHit:(a,d,m,r)=>r.amount,accuracy:(a,m)=>m.acc,orderBonus:()=>0,speedFactor:()=>1,blocksConfusion:()=>false,endTurn:()=>0,critFactor:()=>1,blockDrop:()=>false};
// V4 reference battle rules; integrate as the single source of damage and status resolution.
const stageFactor=n=>n>=0?(2+n)/2:2/(2-n);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const stageKeys=['atk','def','spd','spatk','spdef'];
const STAT_KEYS=['hp','atk','def','spatk','spdef','spd'];
function typesOf(s){return [...new Set(Array.isArray(s?.types)&&s.types.length?s.types:[s?.type].filter(Boolean))].slice(0,2)}
function typeEffectiveness(moveType,def,chart){return typesOf(def).reduce((factor,t)=>factor*(chart[moveType]?.[t]??1),1)}
function stabMultiplier(moveType,att){return typesOf(att).includes(moveType)?1.5:1}
// UID is permanent and travels with a traded monster. Fixed +2/-2 actual points, not a reroll per battle.
function individualTraits(individual){const uid=typeof individual==='string'?individual:individual?.uid;if(!uid)return {boost:null,penalty:null,offsets:{}};let h=2166136261;for(const c of String(uid)){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0}const i=h%6,j=(i+1+Math.floor(h/6)%5)%6;return {boost:STAT_KEYS[i],penalty:STAT_KEYS[j],offsets:{[STAT_KEYS[i]]:2,[STAT_KEYS[j]]:-2}}}
function stats(s,L,individual){const [hp,atk,def,spd]=s.base,[sa,sd]=s.baseSpecial||[atk,def];const f=v=>Math.floor(v*2*L/100)+5;const out={hp:Math.floor(hp*2*L/100)+L+10,atk:f(atk),def:f(def),spd:f(spd),spatk:f(sa),spdef:f(sd)};for(const [k,v] of Object.entries(individualTraits(individual).offsets))out[k]=Math.max(1,out[k]+v);return out;}
function createCombatant(s,level,moves,abilities={},individual){const base=stats(s,level,individual);return {species:s.id,type:s.type,types:typesOf(s),traits:individualTraits(individual),level,base,hp:base.hp,stages:Object.fromEntries(stageKeys.map(k=>[k,0])),pp:Object.fromEntries(moves.map(m=>[m.id,m.pp])),ability:s.ability,abilityKind:abilities[s.ability]?.kind,status:null,statusTurns:0,confusion:0,guard:false,guardChain:0,acted:false,flinch:false};}
const aKind=(a,k)=>a.abilityKind===k;
function effective(a,k){let v=a.base[k]*stageFactor(a.stages[k]||0);if(k==='spd'){if(a.status==='paralysis')v*=.75;if(aKind(a,'fullSpeed')&&a.hp===a.base.hp)v*=1.1;}if(k==='atk'&&a.status==='burn')v*=.75;return v;}
function damage(att,def,m,chart,rng=Math.random){const mult=m.id==='__struggle'?1:typeEffectiveness(m.type,def,chart),stab=m.id==='__struggle'?1:stabMultiplier(m.type,att),crit=rng()<(m.critRate??.0625);const special=m.category==='special';let attack=effective(att,special?'spatk':'atk'),defense=effective(def,special?'spdef':'def')*HOOKS.defenseFactor(def,m);let ability=1;if(aKind(att,'lowHp')&&att.hp<=att.base.hp/3&&typesOf(att).includes(m.type))ability*=1.2;if(aKind(def,special?'specialGuard':'physicalGuard'))ability*=.85;const base=((2*att.level/5+2)*m.power*attack/defense)/50+2;return {mult,stab,crit,amount:m.power&&mult?Math.max(1,Math.floor(base*stab*mult*(crit?1.5*HOOKS.critFactor(def):1)*(.85+.15*rng())*ability*HOOKS.damageFactor(att,def,m,mult))):0};}
function turnOrder(a,am,b,bm,rng=Math.random){const p=(am.priority||0)-(bm.priority||0);if(p)return p>0?[0,1]:[1,0];const k=HOOKS.orderBonus(a)-HOOKS.orderBonus(b);if(k)return k>0?[0,1]:[1,0];const d=effective(a,'spd')*HOOKS.speedFactor(a)-effective(b,'spd')*HOOKS.speedFactor(b);return d?d>0?[0,1]:[1,0]:rng()<.5?[0,1]:[1,0]}
const changeStage=(a,k,v)=>{if(v<0&&HOOKS.blockDrop(a,k,v))return 0;const old=a.stages[k];a.stages[k]=clamp(old+v,-3,3);return a.stages[k]-old};
const heal=(a,v)=>{const h=Math.min(a.base.hp-a.hp,Math.max(0,Math.floor(v)));a.hp+=h;return h};
const hurt=(a,v)=>{const d=Math.min(a.hp,Math.max(0,Math.floor(v)));a.hp-=d;return d};
function status(a,s){if(!['poison','burn','paralysis','frost','sleep','confusion'].includes(s)||a.statusImmune===s)return false;const immune={poison:'immunePoison',paralysis:'immuneParalysis',frost:'immuneFrost',confusion:'immuneConfusion'};if(immune[s]&&a.abilityKind===immune[s])return false;if(s==='confusion'){if(a.confusion||HOOKS.blocksConfusion(a))return false;a.confusion=3;return true;}if(a.status)return false;a.status=s;a.statusTurns=(s==='frost'||s==='sleep')?2:0;return true;}
const STRUGGLE={id:'__struggle',name:'Siste innsats',type:'VANLIG',power:45,acc:100,category:'physical',priority:0,effect:{kind:'recoil',value:.25,chance:1}};
function executeMove(att,def,move,chart,rng=Math.random){
 if(att.hp<=0||def.hp<=0)return {skipped:true};if(att.acted)return {skipped:true};
 if(move.id&&move.id!==STRUGGLE.id&&(att.pp[move.id]??0)<=0)return {noPP:true};
 att.acted=true;
 if(att.flinch){att.flinch=false;att.guardChain=0;return {flinch:true};}
 if(att.status==='paralysis'&&rng()<.15){att.guardChain=0;return {paralyzed:true};}
 if(att.status==='frost'||att.status==='sleep'){const blocked=att.status;att.statusTurns=Math.max(0,(att.statusTurns??2)-1);const expired=att.statusTurns===0;if(expired){att.status=null;att.statusTurns=0;att.statusImmune=blocked;}att.guardChain=0;return {[blocked==='sleep'?'asleep':'frozen']:true,expiredStatus:expired?blocked:null};}
 att.statusImmune=null;
 if(att.confusion){att.confusion--;if(rng()<.25){att.guardChain=0;return {confused:true,selfDamage:hurt(att,Math.max(1,att.base.hp/16))};}}
 if(move.id&&move.id!==STRUGGLE.id)att.pp[move.id]--;
 const e=move.effect,kind=e?.kind;
 if(kind!=='guard')att.guardChain=0;
 if(rng()*100>=HOOKS.accuracy(att,move))return {miss:true};
 if(kind==='guard'){const success=att.guardChain===0||rng()<Math.pow(1/3,att.guardChain);att.guardChain++;att.guard=success;return {guard:success};}
 if(move.target!=='self'&&def.guard)return {blocked:true};
 if(move.heal)return {healed:heal(att,att.base.hp*move.heal)};
 let event={damage:0,mult:1,stab:1,crit:false,hits:[]};
 if(move.power){const count=kind==='multi'?2:1;for(let i=0;i<count&&def.hp>0;i++){const r=damage(att,def,{...move,power:move.power/count},chart,rng);const actual=hurt(def,HOOKS.directHit(att,def,move,r));event.damage+=actual;event.hits.push(actual);event.mult=r.mult;event.stab=r.stab;event.crit||=r.crit;}}
 if(move.power&&event.mult===0)return {...event,immune:true};
 if(!e||rng()>=e.chance)return event;
 if(kind==='drain')event.healed=heal(att,event.damage*e.value);
 if(kind==='recoil'&&event.damage)event.recoil=hurt(att,Math.max(1,event.damage*e.value));
 if(kind==='selfStage'||kind==='targetStage'){const who=kind==='selfStage'?att:def;if(who.hp>0)event.stage={target:kind,stat:e.stat,value:changeStage(who,e.stat,e.value)};}
 if(kind==='status'&&def.hp>0)event.status=status(def,e.value)?e.value:null;
 if(kind==='cleanse'){att.status=null;att.statusTurns=0;att.confusion=0;event.cleansed=true;}
 if(kind==='flinch'&&!def.acted&&def.hp>0){def.flinch=true;event.flinch=true;}
 return event;
}
function beginTurn(...mons){for(const a of mons){a.guard=false;a.acted=false;a.flinch=false;}}
function endTurn(...mons){return mons.map(a=>{if(a.hp<=0)return {};const residual=['poison','burn'].includes(a.status)?hurt(a,Math.max(1,a.base.hp/(a.status==='poison'?8:16))):0;const regenerated=a.hp>0&&aKind(a,'regen')?heal(a,Math.max(1,a.base.hp/32)):0;const item=a.hp>0?HOOKS.endTurn(a):0;return {residual,regenerated,item};});}
function resetOnSwitch(a){a.stages=Object.fromEntries(stageKeys.map(k=>[k,0]));a.guard=false;a.guardChain=0;a.confusion=0;a.flinch=false;a.acted=false;}
const learnedMoves=(s,level,moves)=>[...new Set(s.learn.filter(([l,id])=>l<=level&&moves[id]).map(([,id])=>id))];
function replaceMove(mon,s,moves,slot,newId,{inBattle=false}={}){if(inBattle)throw Error('Angrep kan ikke endres midt i kamp');if(!Number.isInteger(slot)||slot<0||slot>=4||mon.moves.length!==4)throw Error('Ugyldig slot');if(!learnedMoves(s,mon.level,moves).includes(newId)||mon.moves.includes(newId))throw Error('Ulovlig eller duplisert angrep');const old=mon.moves[slot];mon.moves[slot]=newId;return {old,newId};}
function chooseMoves(s,level,moves){const known=learnedMoves(s,level,moves),out=[];const add=id=>{if(known.includes(id)&&!out.includes(id)&&out.length<4)out.push(id)};if(level===1){(s.startingMoves||known).forEach(add);return out;}const own=typesOf(s);const score=id=>{const m=moves[id];return m.power*m.acc*(own.includes(m.type)?1.5:1)*(m.category===s.attributes?.damagePreference?1.08:1)*(m.priority?1.1:1)};const best=ls=>ls.sort((a,b)=>score(b)-score(a))[0];add(s.signature);for(const type of own)add(best(known.filter(id=>moves[id].type===type&&moves[id].power&&!out.includes(id))));if(out.length<3)add(best(known.filter(id=>!own.includes(moves[id].type)&&moves[id].type!=='VANLIG'&&moves[id].power&&!out.includes(id))));const util=known.filter(id=>!out.includes(id)&&(!moves[id].power||moves[id].priority));const preference=s.role==='tank'?util.find(id=>moves[id].heal)||util.find(id=>moves[id].effect?.kind==='guard'):s.role==='fast'?util.find(id=>moves[id].priority):util.find(id=>moves[id].effect?.kind==='selfStage'&&moves[id].effect?.stat===(s.attributes?.damagePreference==='special'?'spatk':'atk'));add(preference||util[0]);known.sort((a,b)=>score(b)-score(a)).forEach(add);return out;}
function aiPickMove(a,d,ids,moves,chart,rng=Math.random){const opts=ids.filter(id=>a.pp[id]>0&&moves[id]);if(!opts.length)return STRUGGLE;const score=id=>{const m=moves[id],e=m.effect;let v=damage(a,d,m,chart,()=>.5).amount*m.acc/100;if(m.power&&typeEffectiveness(m.type,d,chart)===0&&m.id!==STRUGGLE.id)return 0;if(m.heal)v=a.hp/a.base.hp<.45?Math.min(a.base.hp-a.hp,a.base.hp*m.heal)*.9:0;if(e?.kind==='selfStage'&&!m.power)v=a.stages[e.stat]<2&&a.hp/a.base.hp>.45?d.base.hp*.12:0;if(e?.kind==='targetStage'&&!m.power)v=d.stages[e.stat]>-2?d.base.hp*.09:0;if(e?.kind==='cleanse')v=a.status||a.confusion?d.base.hp*.15:0;if(e?.kind==='guard')v=a.guardChain===0?d.base.hp*.045:0;if(e?.kind==='status'&&!d.status)v+=d.base.hp*.1*e.chance;if(e?.kind==='recoil')v*=.85;if(m.priority&&effective(a,'spd')<effective(d,'spd')&&v>=d.hp)v+=d.base.hp*.3;return v*(.95+.1*rng());};const id=opts.map(id=>[id,score(id)]).sort((a,b)=>b[1]-a[1])[0][0];return {...moves[id],id};}

function advanceLevel(mon,registry,moves,targetLevel,{autoSelect=false}={}){
  if(!Number.isInteger(targetLevel)||targetLevel<mon.level||targetLevel>100)throw new Error('Invalid target level');
  const events=[];let s=registry[mon.species];if(!s)throw new Error('Unknown species');
  const valid=id=>!!moves[id]&&(s.learn.some(([lv,m])=>lv<=mon.level&&m===id)||(mon.fieldLearned?.includes(id)&&s.fieldCompatible?.includes(moves[id].fieldTechnique)));
  mon.moves=[...new Set((mon.moves||[]).filter(valid))].slice(0,4);
  function fill(){for(const id of chooseMoves(s,mon.level,moves))if(mon.moves.length<4&&!mon.moves.includes(id))mon.moves.push(id);}
  fill();
  while(mon.level<targetLevel){
    const old=stats(s,mon.level,mon);const oldHp=mon.hp??old.hp;mon.level++;
    const newly=s.learn.filter(([lv])=>lv===mon.level).map(([,id])=>id);
    events.push({kind:'level',level:mon.level,learn:newly});
    while(s.evo&&mon.level>=s.evo[0]){const before=s;const next=registry[s.evo[1]];if(!next)throw new Error('Missing evolution');s=next;mon.species=s.id;events.push({kind:'evolution',from:before.id,to:s.id,level:mon.level,learn:s.learn.filter(([lv,id])=>lv<=mon.level&&!before.learn.some(([l,m])=>l<=mon.level&&m===id)).map(([,id])=>id)});}
    const now=stats(s,mon.level,mon);mon.hp=oldHp<=0?0:Math.max(1,Math.min(now.hp,Math.round(oldHp/old.hp*now.hp)));
    if(autoSelect)mon.moves=chooseMoves(s,mon.level,moves);else{mon.moves=mon.moves.filter(valid);fill();}
  }
  return {mon,events,stats:stats(s,mon.level,mon)};
}

// Field manuals are separate from level learnsets; preserve learned field moves in saves.
const hasFlag=(flags,id)=>Array.isArray(flags)?flags.includes(id):!!flags?.[id];
function fieldKnown(mon,s,fields,progress){return (mon.fieldLearned||[]).filter(id=>Object.values(fields).some(f=>f.moveId===id&&f.compatibleSpecies.includes(s.id)&&hasFlag(progress.badges,f.badge)&&hasFlag(progress.manuals,f.manualId)));}
function knownMoves(mon,s,moves,fields,progress){return [...new Set([...s.learn.filter(([l,id])=>l<=mon.level&&moves[id]).map(([,id])=>id),...fieldKnown(mon,s,fields,progress)])];}
function teachField(mon,s,key,fields,progress,slot,{inBattle=false}={}){
 if(inBattle)throw Error('Kan ikke lære feltangrep i kamp');
 const f=fields[key];if(!f||!hasFlag(progress.badges,f.badge)||!hasFlag(progress.manuals,f.manualId))throw Error('Mangler fagmerke eller feltmanual');
 if(!f.compatibleSpecies.includes(s.id)||mon.species!==s.id)throw Error('Inkompatibel art');
 if(!Array.isArray(mon.moves)||mon.moves.length<1||mon.moves.length>4||!Number.isInteger(slot)||slot<0||slot>Math.min(3,mon.moves.length))throw Error('Velg en av fire angrepsplasser');
 const existing=mon.moves.indexOf(f.moveId);if(existing>=0)return {old:f.moveId,newId:f.moveId,slot:existing};
 const old=mon.moves[slot];mon.fieldLearned=[...new Set([...(mon.fieldLearned||[]),f.moveId])];mon.moves[slot]=f.moveId;return {old,newId:f.moveId,slot};
}
function equipKnown(mon,s,moves,fields,progress,slot,id,{inBattle=false}={}){
 if(inBattle)throw Error('Kan ikke bytte angrep i kamp');
 if(!Array.isArray(mon.moves)||mon.moves.length>4||!Number.isInteger(slot)||slot<0||slot>Math.min(3,mon.moves.length))throw Error('Ugyldig angrepsplass');
 if(!knownMoves(mon,s,moves,fields,progress).includes(id)||mon.moves.includes(id))throw Error('Angrepet er ikke lært eller er allerede aktivt');
 const old=mon.moves[slot];mon.moves[slot]=id;return {old,newId:id};
}
function checkGate(key,party,registry,fields,progress){
 const f=fields[key];if(!f)return {ok:false,reason:'unknown_gate'};
 if(!hasFlag(progress.badges,f.badge))return {ok:false,reason:'badge',required:f.badge};
 if(!hasFlag(progress.manuals,f.manualId))return {ok:false,reason:'manual',required:f.manualId};
 const compatible=party.filter(m=>registry[m.species]&&f.compatibleSpecies.includes(m.species));
 if(!compatible.length)return {ok:false,reason:'species',type:f.type};
 const mon=compatible.find(m=>m.fieldLearned?.includes(f.moveId)&&m.moves?.includes(f.moveId));
 return mon?{ok:true,uid:mon.uid,moveId:f.moveId}:{ok:false,reason:'equip',moveId:f.moveId};
}
// Map engine must validate destination against a trusted safe-waypoint registry.
// No unlocking, item duplication, healing or new discovery occurs by retreating.
function retreatToSafeWaypoint(save,waypoints,{inBattle=false}={}){
 if(inBattle)throw Error('Kan ikke returnere midt i kamp');
 const id=save.lastSafeWaypoint,w=waypoints[id];if(!w||!save.visitedSafeWaypoints?.includes(id))throw Error('Ingen tidligere besøkt sikker plass');
 return {map:w.map,x:w.x,y:w.y,waypoint:id};
}

return { HOOKS, stageFactor, STAT_KEYS, typesOf, typeEffectiveness, stabMultiplier, individualTraits, stats, createCombatant, damage, turnOrder, STRUGGLE, executeMove, beginTurn, endTurn, resetOnSwitch, learnedMoves, replaceMove, chooseMoves, aiPickMove, advanceLevel, hasFlag, fieldKnown, knownMoves, teachField, equipKnown, checkGate, retreatToSafeWaypoint };
})();
