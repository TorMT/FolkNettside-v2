// Siving-Mon V9 – additive map module. Load after data/story.js + data/world-dress.js, before game.js.
// All existing map IDs/coords/doors remain; changes only at the listed optional doors/wall cells.
// On conflict fail loudly, never overwrite a story object. No browser API needed to assemble the maps.
const V9 = (() => {
  const C=V9_CONTENT, by=Object.fromEntries(C.areas.map(a=>[a.id,a])), quests=Object.fromEntries(C.quests.map(q=>[q.id,q]));
  const key=(x,y)=>`${x},${y}`;
  const val=(m,x,y)=>m.tiles[y]?.[x];
  const inside=(m,x,y)=>x>=0&&y>=0&&x<m.w&&y<m.h;
  const free=(m,x,y)=>inside(m,x,y)&&!!TILES[val(m,x,y)]?.walk&&!m.objects[key(x,y)]&&!m.crates.some(c=>c.x===x&&c.y===y);
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  function assert(ok,msg){if(!ok)throw new Error('V9: '+msg);}
  function s(){return game.save;}
  function state(){const v=s().v9 ||= {};v.collections ||= {};v.visited ||= {};v.quests ||= {};v.fieldWins ||= {};v.worldEvents ||= {};v.items ||= {};return v;}
  function count(kind){return C.collectibles.filter(c=>c.kind===kind&&state().collections[c.id]).length;}
  function canEnter(a){
    const save=s();if(!save)return false;
    if((save.medals||[]).length<a.minMedals)return false;
    if(a.postgame&&!save.flags?.league_cleared)return false;
    if(a.field&&!WORLD_STATE.abilities.has(a.field))return false;
    if(a.requiresAchievement&&!save.achievements?.[a.requiresAchievement])return false;
    if(a.requiresCollection&&count(a.requiresCollection.kind)<a.requiresCollection.count)return false;
    return true;
  }
  function lockText(a){
    if(a.requiresAchievement)return 'Døra har et merkelig symbol. Du kjenner visst ikke de rette folkene ennå.';
    if(a.requiresCollection)return 'Tolv flaskeposter viser veien hit. Du mangler fortsatt noen.';
    if(a.postgame)return 'Området er stengt fram til du har vunnet ligaen.';
    if(a.field)return `Du trenger ${a.minMedals} medaljer og et aktivt feltangrep (${FIELD_MOVES[a.field]?.name||a.field}).`;
    return `Området krever ${a.minMedals} medaljer.`;
  }
  function setAnchor(m,id,x,y){assert(free(m,x,y),`returanker ${m.id}.${id} (${x},${y}) er sperret`);assert(!m.anchors[id],`duplikatanker ${id}`);m.anchor(id,x,y);}
  // Existing doors with a banke_ event are upgraded in place. All other knock dialogs stay.
  function attach(m,a){
    const [x,y]=a.door,[rx,ry]=a.returnPos,old=m.objects[key(x,y)], aid=a.id+'_return';
    assert(inside(m,x,y),`${a.id} inngang utenfor ${m.id}`);
    assert(Math.abs(rx-x)+Math.abs(ry-y)===1,`${a.id} retur må ligge ved døra`);
    assert(free(m,rx,ry),`${a.id} retur kolliderer (${rx},${ry})`);
    if(m.id==='trondheim'){
      assert(m.facades.some(f=>x===f.x+Math.floor(f.w/2)&&y===f.y+f.h-1),`${a.id} dør ikke på en fasade`);
      // FolkNettside: tekniske bygg (trafo, hall) har ikke fått banke-dør i live-kartet. Døra legges da på fasadens
      // dørplass, bare hvis ruta foran er fri. Ellers kreves den gamle banke-døra som før.
      if(!old){assert(val(m,x,y)==='B'&&free(m,x,y+1),`${a.id} mangler dør og fri plass foran (${x},${y})`);m.set(x,y,':');}
      else assert(old.type==='warp'&&old.event===`banke_${x}_${y}`,`${a.id} krever den gamle banke-døra (${x},${y})`);
      // No new exterior footprint. The old door tile is kept as it was.
    }else{
      assert(!old&&val(m,x,y)==='#',`${a.id} sideinngang erstatter ikke tom vegg`);
      assert(x===0||y===0||x===m.w-1||y===m.h-1,`${a.id} må ligge i sidevegg`);
      m.set(x,y,TILES[val(m,rx,ry)]?.walk?val(m,rx,ry):'f');
    }
    setAnchor(m,aid,rx,ry);
    m.warp(x,y,{door:true,to:a.id,at:'entry',v9Door:true,cond:()=>canEnter(a),locked:lockText(a),dir:'up'});
    // Keep a reachable return anchor, do not alter any existing anchor or any adjacent tile.
  }
  function ensurePlacement(m,x,y,label){assert(free(m,x,y),`${m.id}: ${label} overlapper kartobjekt/vegg på ${x},${y}`);assert(!Object.values(m.anchors).some(a=>a.x===x&&a.y===y),`${m.id}: ${label} overlapper anker`);}
  function putThing(m,pos,id,prop,glyph){const [x,y]=pos;ensurePlacement(m,x,y,id);m.thing(x,y,{talk:id,img:'v9_'+prop,glyph,color:'#cdd0d8'});}
  function onQuest(G,q){
    return (async()=>{const v=state(),a=v.quests[q.id]||={started:false,found:false,done:false};
      if(a.done)return G.scene(q.repeat.map(l=>[q.npc,l]));
      if(!a.started){a.started=true;game.autosave();return G.scene(q.start.map(l=>[q.npc,l]));}
      if(!a.found)return G.scene(q.active.map(l=>[q.npc,l]));
      // Commit flags + reward before awaiting UI; no duplicate on repeated clicks/reload.
      a.done=true;s().flags[q.doneFlag]=true;G.give(q.reward.item,q.reward.qty);
      // Add-on items kept in separate state until installed in engine's native inventory.
      for(const it of C.items.filter(it=>it.sourceQuest===q.id))v.items[it.id]=(v.items[it.id]||0)+1;
      game.autosave();await G.scene(q.done.map(l=>[q.npc,l]));await G.say(`Du fikk ${q.reward.qty} × ${ITEMS[q.reward.item].name}.`);
    })();
  }
  function collect(G,c){const v=state();if(v.collections[c.id])return G.say('Du har allerede registrert dette funnet.');v.collections[c.id]=true;game.autosave();return G.say(c.description);}
  function registerEvents(){
    for(const a of C.areas){const q=quests[a.quest];EVENTS[a.id+'_enter']=async G=>{state().visited[a.id]=true;game.autosave();};
      EVENTS[q.id]=G=>onQuest(G,q);
      EVENTS[q.id+'_goal']=async G=>{const v=state(),p=v.quests[q.id];if(!p?.started)return G.say('Et merket objekt. Spør personen ved inngangen.');if(p.found)return G.say('Du har allerede registrert dette.');p.found=true;s().flags[q.evidenceFlag]=true;game.autosave();await G.scene(q.found);};
      EVENTS[a.id+'_info']=G=>G.say(a.field?`Merkede hindringer kan åpnes med ${FIELD_MOVES[a.field]?.name||a.field}. Utgangen er tilbake ved inngangen.`:'Undersøk rommet. Det merkede objektet hører til det lokale oppdraget.');
    }
    for(const c of C.collectibles)EVENTS[c.id]=G=>collect(G,c);
    for(const t of C.trainers){
      assert(!TRAINERS[t.id],`trener-ID finnes fra før: ${t.id}`);
      TRAINERS[t.id]={name:t.name,team:t.team.map(m=>[SPECIES[m.species].name,m.level]),optional:true,dlg:t.id};
      D[t.id]={...t.dialogue,loss:['Godt forsøk! Kom tilbake når laget er klart.']};
    }
  }
  function build(a,m){
    const floor=a.tiles.map(row=>[...row]);m.tiles=floor;m.anchor('entry',...a.entry);
    m.warp(...a.exit,{to:a.parent,at:a.id+'_return',dir:'down'});
    if(a.emergencyExit)m.warp(...a.emergencyExit,{to:a.parent,at:a.id+'_return',dir:'down'});
    const q=quests[a.quest];ensurePlacement(m,...a.npcPos,q.id);m.npc(...a.npcPos,{talk:q.id,dir:'down',walker:'v9_'+a.theme,color:'#64748b'});
    putThing(m,a.goalPos,q.id+'_goal',a.prop,'◆');putThing(m,a.infoPos,a.id+'_info','notice','?');
    for(const c of C.collectibles.filter(c=>c.area===a.id)){putThing(m,c.pos,c.id,c.kind,'✦');}
    for(const t of C.trainers.filter(t=>t.area===a.id)){ensurePlacement(m,...t.pos,t.id);m.npc(...t.pos,{trainer:t.id,sight:false,optional:true,dir:'left',walker:'v9_'+a.theme,color:'#64748b'});}
    if(a.zone)m.zone(0,0,m.w,m.h,a.zone,{all:false});
  }
  function install(){
    // Validate all references on load. Register definitions before resolving links.
    for(const a of C.areas){assert(!MAP_DEFS[a.id],`kart-ID finnes allerede ${a.id}`);assert(quests[a.quest],`mangler quest ${a.quest}`);
      defineMap(a.id,{name:a.name,region:a.region,w:a.tiles[0].length,h:a.tiles.length,base:'#',noWild:!a.zone,dark:a.needsLight,needsLight:a.needsLight,onEnter:a.id+'_enter',build:m=>build(a,m)});
    }
    registerEvents();
    for(const [id,rows] of Object.entries(C.encounters)){
      assert(!ENCOUNTERS[id],`spawn-ID finnes allerede ${id}`);ENCOUNTERS[id]=rows.filter(r=>!C.weather_policy.restrictedWildSpecies.includes(r.species)&&!C.weather_policy.rules.some(p=>p.species===r.species)).map(r=>[SPECIES[r.species].name,r.minLevel,r.maxLevel,r.weight]);
      // The V8 filter must also apply to these tables. No conditional target becomes available by default.
    }
    for(const a of C.areas){const def=MAP_DEFS[a.parent];assert(def,`ukjent forelder ${a.parent}`);assert(!MAP_CACHE[a.parent],`installer V9 før getMap(${a.parent}) er kalt`);(def.after||=[]).push(m=>attach(m,a));}
    // Exterior hints are optional existing-space objects, not new buildings. Keep them decorative/non-solid until safe.
    // No objects placed on main story routes, TISK ring, return anchors, occupied tiles or facade safety margins.
    (MAP_DEFS.trondheim.after||=[]).push(m=>{
      for(const h of C.world_interactions){const [x,y]=h.pos;assert(free(m,x,y),`utendørs hint ${h.id} er ikke på tom rute`);
        assert(!Object.values(m.anchors).some(a=>Math.abs(a.x-x)+Math.abs(a.y-y)<=1),`hint nær anker ${h.id}`);
        assert(!m.facades.some(f=>x>=f.x-1&&x<f.x+f.w+1&&y>=f.y-2&&y<f.y+f.h+1),`hint under fasade ${h.id}`);
        // Walkable event only; original path stays open. Prompt once; interact nearby can read again via journal.
        EVENTS[h.id]=G=>G.say(h.title+': '+h.text);m.event(x,y,{id:h.id,once:true,v9Hint:true});
      }
    });
  }
  return {install,canEnter,state,count,attach,free};
})();
V9.install();
