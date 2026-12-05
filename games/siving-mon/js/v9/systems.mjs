// Pure helpers; reuse V8's authoritative weather/time, existing 6-stat battle engine and save schema.
export function fieldAbilitiesFor(species, defs) { return defs.filter(d=>d.species.includes(+species)); }
export function fieldAbilityFor(species, defs, selectedId) { const a=fieldAbilitiesFor(species,defs);return a.find(d=>d.id===selectedId)||a[0]||null; }
export function countCollection(save, defs, kind) {return defs.filter(d=>d.kind===kind && save?.v9?.collections?.[d.id]).length;}
export function eligibleRows(rows,policy,{weather='cloudy',period='day'}={}) {
 const restricted=new Set(policy.restrictedWildSpecies); const rules=new Map(policy.rules.map(r=>[r.species,r]));
 return rows.filter(r=>{if(restricted.has(r.species))return false;const p=rules.get(r.species);return !p||((!p.weather.length||p.weather.includes(weather))&&(!p.period||p.period===period));});
}
export function encounterRows(C,area,ctx,ability,speciesById) {
 const rows=(C.encounters[area]||[]).map(r=>({...r}));const a=C.areas.find(a=>a.id===area);
 for(const r of C.weather_additions.filter(r=>r.area===area && (r.weather.includes('any')||r.weather.includes(ctx.weather))&&r.time.includes(ctx.period))){const old=rows.find(x=>x.species===r.species);if(old)old.weight+=r.weight;else rows.push({species:r.species,minLevel:a.level[0],maxLevel:a.level[1],weight:r.weight});}
 return eligibleRows(rows,C.weather_policy,ctx).map(r=>({...r,weight:r.weight*(ability?.params.weightType&&speciesById[r.species]?.types.includes(ability.params.weightType)?ability.params.factor:1)}));
}
export function chooseEncounter(rows,rng=Math.random){const total=rows.reduce((s,r)=>s+r.weight,0);if(!(total>0))return null;let n=rng()*total;for(const r of rows){n-=r.weight;if(n<0)return {species:r.species,level:r.minLevel+Math.floor(rng()*(r.maxLevel-r.minLevel+1))};}return null;}
export function encounterRate(base,ability){return Math.max(0,Math.min(1,base*(ability?.params.encounterFactor||1)));}
export function fishMiss(base,ability){return ability?.params.fishMiss??base;}
export function nearestCollectible(defs,save,area,x,y,ability){if(!ability?.params.radius)return null;const kind=ability.id==='v9_mineral'?'mineral':null;if(ability.id==='v9_sonar'&&!['v9_vrakfelt','v9_havdyp','v9_underjordisk_sjo','v9_foss'].includes(area))return null;
 return defs.filter(c=>c.area===area&&!save.v9?.collections?.[c.id]&&(!kind||c.kind===kind)).map(c=>({id:c.id,dx:c.pos[0]-x,dy:c.pos[1]-y,d:Math.abs(c.pos[0]-x)+Math.abs(c.pos[1]-y)})).filter(c=>c.d<=ability.params.radius).sort((a,b)=>a.d-b.d)[0]||null;}
export function gainFriendship(mon,n,ability){if(n<=0){mon.friendship=Math.max(0,Math.min(255,(mon.friendship||0)+n));return n;}const total=n*(ability?.params.friendFactor||1)+(mon.v9FriendRemainder||0),gain=Math.floor(total);mon.v9FriendRemainder=total-gain;mon.friendship=Math.max(0,Math.min(255,(mon.friendship||0)+gain));return gain;}
export function xpWithAbility(base,ability){return Math.floor(base*(ability?.params.xpFactor||1));}
export function heldDamageFactor(item,category,moveType,incoming=false,critical=false){let p=item?.effect||{};if(incoming){return (p.incomingType===moveType?p.factor:1)*(critical?(p.incomingCriticalFactor||1):1);}return category==='special'?(p.specialDamageFactor||1):category==='physical'?(p.physicalDamageFactor||1):1;}
export function heldAccuracy(item,base){return Math.min(100,base*(item?.effect?.accuracyFactor||1));}
export function heldSpeed(item,base){return base*(item?.effect?.speedFactor||1);}
export function consumeStatDropBlock(combatant,items,delta){const it=items.find(i=>i.id===combatant.heldItem);if(delta<0&&it?.effect.preventStatDrop){combatant.itemUsed=it.id;combatant.heldItem=null;return true;}return false;}
export function fieldMethodEligible(method,save){const u=method.unlock;return (save.medals?.length||0)>=(u.minMedals||0)&&(!u.item||!!(save.bag?.[u.item]||save.v9?.items?.[u.item]))&&(!u.distinctFishSpecies||new Set(save.v9?.fishSpecies||[]).size>=u.distinctFishSpecies);}
// Daily world events use local Oslo date and cache from V8. No gameplay lock on actual weather.
export function eventEligible(event,ctx,save,rng=Math.random){const c=event.conditions;if(save.v9?.worldEvents?.[event.id]===ctx.date)return false;if(c.weather&&c.weather!==ctx.weather)return false;if(c.time&&c.time!==ctx.period)return false;if(c.weekday&&!c.weekday.includes(ctx.weekday))return false;if(c.flag&&!save.flags?.[c.flag]&&!save.achievements?.[c.flag])return false;if(c.chance&&rng()>=c.chance)return false;return true;}
export function achievementEligible(a,save,C,party=[]){const v=save.v9||{},[kind,which,n]=a.trigger.split(':');if(kind==='collection')return countCollection(save,C.collectibles,which)>=+n;if(kind==='visited')return Object.keys(v.visited||{}).length>=+which;if(kind==='quests')return Object.values(v.quests||{}).filter(q=>q.done).length>=+which;if(kind==='quest')return !!v.quests?.[which]?.done;if(kind==='wins_no_kok')return Object.keys(v.fieldWins||{}).length>=+which;if(kind==='friendship')return party.some(m=>m.friendship>=+n&&fieldAbilityFor(m.species,C.field_abilities)?.id==='v9_'+which);return false;}
