// What it takes to build the projects: which builds there are (from data/projects.json), and their
// shopping list, made parts and tools (from assets/builds/<slug>/build.json). No DOM here.
import {projectLocalFileURL,scrappedReasons} from "../components/project-card.js?v=44845c488c66c92812d605f91a08ed24782c46cd";

export const STORE_KEY="folk.verksted.v1";
const BUILD_PAGE=/^\.\/assets\/builds\/index\.html\?modell=([a-z0-9][a-z0-9-]*)$/;
const SLUG=/^[a-z0-9][a-z0-9-]*$/;
export const MADE={print:"3D-printes",machine:"Maskineres","machine then coat":"Maskineres og overflatebehandles",saw:"Sages",
  "saw then drill":"Sages og bores","saw then drill then grind":"Sages, bores og slipes","saw then drill then thread":"Sages, bores og gjenges",
  cut:"Skjæres ut",drill:"Bores",turning:"Dreies",laser:"Laserkuttes"};
const norm=text=>String(text??"").replace(/\s+/g," ").trim().toLocaleLowerCase("nb");

/** Every build of every project, in the order of the data. A project with several builds keeps them apart. */
export function listBuilds(projects){
  const out=[];
  for(const project of projects){
    const found=new Map();
    for(const item of [...(project.models||[]),...(project.links||[])]){
      const slug=BUILD_PAGE.exec(item?.url||"")?.[1];
      if(!slug||found.has(slug))continue;
      found.set(slug,(project.models||[]).includes(item)?item:{});
    }
    if(SLUG.test(project.scene?.build||"")&&!found.has(project.scene.build))found.set(project.scene.build,{});
    const several=found.size>1,title=project.shortTitle||project.title;
    for(const [slug,model] of found){
      out.push({slug,project:project.slug,projectTitle:title,name:several?model.title||slug:title,several,group:several&&model.group||"",
        status:project.status||"",scrapped:scrappedReasons(project).length>0,
        price:(model.facts||[]).find(fact=>/^pris/i.test(fact))||"",modelTitle:model.title||"",
        dive:/dykk|\bdpv\b|under ?water/i.test(`${project.slug} ${project.title}`)});
    }
  }
  return out;
}

/** The print and drawing zips of a build's project. A zip that names one of the builds belongs to that build only. */
export function printFiles(project,build,builds){
  const zips=(project?.links||[]).filter(item=>projectLocalFileURL(item?.url).endsWith(".zip")&&/print|stl|3mf|3d|step/i.test(`${item.label} ${item.url}`));
  const names=builds.filter(item=>item.project===build.project&&item.modelTitle).map(item=>item.modelTitle);
  const named=zips.filter(item=>names.some(name=>item.label?.includes(name)));
  const list=named.length?named.filter(item=>build.modelTitle&&item.label.includes(build.modelTitle)):zips;
  return list.map(item=>({label:item.label||"Printfiler",href:item.url}));
}

// Sorting only, so a shop visit goes aisle by aisle. A name that fits nowhere lands in "Annet". First match wins.
const GROUPS=[
  ["Tetning, lim og kjemi",/^(flatpakning|tri-clamp-pakning|tetningslist|gjengetetning|fugemasse|rund gummisnor)|o-ring|epoksy|gjengetape|ptfe-tape|silikonfett|primer|støpemasse|kjølepasta|skruelås|isopropanol|lut og syre godkjent|tørkepose/],
  ["Filament",/filament|^tpu \d|^petg (grå|oransje|\()|^pla \(/],
  ["Elektronikk og strøm",/^(\d+ )?(silikonledning|ledning|kabel(?!nippel|klammer)|rund kabel)|aktuator|drikkevannspumpe/],
  ["Skruer og festemidler",/^(\d+ )?(m\d|iso \d|[\d,]+ ?× ?[\d,]+ mm plateskrue)|skrue|skruer|\bscrew\b|\bnut\b|heat-set|sporkuler|mutter$|bolt|blindnagl|gjengestang|slangeklemme|klammer|strips|innsats|monteringstape|skumteip|avstandsstykke|kabelnippel/],
  ["Pneumatikk",/trykkregulator|luftslange|strupetilbakeslag|tilbakeslagsventil|sylindersensor|avluftingsventil|^ventiler 24/],
  ["Elektronikk og strøm",/celle|batteri|sikring|relé|relay|motstand|diode|irf|irl|esp32|raspberry|pololu|drv\d|føler|motor|^esc\b|kondensator|ptc|bryter|knapp|kontakt|contact|ledning|leder|kabel|cable|kretskort|hullkort|board|pcb|eeprom|ntc|microsd|regulator|ldo|tps2552|bat54|mcp|pcm|inr21700|aa litium|18650|holder|osram|ao3401|adafruit|fjærpinne|pogo|magnet|connector|littelfuse|xt30|nikkel|fr4|sensor|transmitter|antenne|antenna|gnss|camera|laser|lwir|led\b|driver|luminus|kω|jbd|r_ilim|krympestrømpe|termopute|termisk lim|gerber|rs485|pigtail|transientvern|waveshare|mean well|schuko|overspenning|koblingsboks|kapsling|potensialfordeling/],
  ["Materialer og deler",/rør|plate|profil|vinkel|stang|stål|flatt|gummi|lekt|stolpe|slange|stropp|snor|glidetape|skum|fjær|spring|plugg|pinne|akryl|glass|lens|asphere|optic|valve|ventil|nippel|albue|reduksjon|t-stykke|kobling|pvc|pom\b|tri-clamp|boks|brett|shim|heatsink/]
];
const GROUP_ORDER=["Elektronikk og strøm","Skruer og festemidler","Materialer og deler","Tetning, lim og kjemi","Pneumatikk","Filament","Annet"];
export function itemGroup(name){return GROUPS.find(([,test])=>test.test(norm(name)))?.[0]||"Annet"}

/** What a build needs from a shop: its own list, and the bought parts of the 3D model that carry a shop name
 * (`designation`). Model parts without one only describe the drawing and are listed apart. */
export function buyItems(data){
  const own=(data?.build?.buy||[]).filter(item=>item?.name);
  const listed=new Set(own.map(item=>norm(item.name))),parts=new Map();
  for(const body of data?.bodies||[]){
    if(!body.bought||!body.designation)continue;
    parts.set(body.designation,(parts.get(body.designation)||0)+1);
  }
  const model=[];
  for(const [text,count] of parts){
    // A price or a shop after the name is a note. A name that says it is a whole set is not counted per piece.
    const [name,...rest]=text.split(/\. (?=Ca\.)/);
    if(listed.has(norm(name)))continue;
    model.push({name,...(/^(ett|én|ein) (sett|pakke)/i.test(name)?{}:{count}),...(rest.length?{note:rest.join(". ")}:{}),model:true});
  }
  return [...own,...model];
}
export function otherBought(data){
  const parts=new Map();
  for(const body of data?.bodies||[])if(body.bought&&body.designation===undefined||body.bought&&body.designation===null){
    const name=body.label||body.name;parts.set(name,(parts.get(name)||0)+1);
  }
  return [...parts].map(([name,count])=>({name,count}));
}

/** Equal things become one line: same name, and both counted or both not. `entries` are {build,data}. */
function merge(entries,pick){
  const map=new Map();
  for(const {build,data} of entries){
    for(const item of pick==="buy"?buyItems(data):data?.build?.[pick]||[]){
      if(!item?.name)continue;
      const counted=Number.isFinite(item.count),key=`${pick}|${counted?"n":"-"}|${norm(item.name)}`;
      let row=map.get(key);
      if(!row)map.set(key,row={key,name:String(item.name),count:counted?0:null,sources:[],model:item.model===true});
      else if(!item.model)row.model=false;
      if(counted)row.count+=item.count;
      let source=row.sources.find(s=>s.build===build.slug);
      if(!source)row.sources.push(source={build:build.slug,count:counted?0:null,notes:[]});
      if(counted)source.count+=item.count;
      if(item.note&&!source.notes.includes(item.note))source.notes.push(item.note);
    }
  }
  return [...map.values()];
}
export function shoppingList(entries){
  const rows=merge(entries,"buy");
  return GROUP_ORDER.map(name=>({name,rows:rows.filter(row=>itemGroup(row.name)===name)})).filter(group=>group.rows.length);
}
export function toolList(entries){return merge(entries,"tools")}

/** The parts to print, saw or cut for one build, under the step of the plan that makes them. */
export function madeParts({build,data}){
  const made=(data?.bodies||[]).filter(body=>!body.bought&&body.made&&body.designation!=="");
  const keyOf=body=>[body.label||body.name,body.material||"",body.made].join("|");
  const rows=new Map();
  for(const body of made){
    const key=keyOf(body);
    if(!rows.has(key))rows.set(key,{key:`${build.slug}|made|${norm(key)}`,name:body.label||body.name,from:body.designation||"",material:body.material||"",how:MADE[body.made]||body.made,count:0,names:[]});
    const row=rows.get(key);row.count++;row.names.push(body.name);
  }
  const left=new Set(rows.values()),groups=[];
  for(const entry of data?.build?.making||[]){
    const mine=[...left].filter(row=>row.names.some(name=>(entry.bodies||[]).includes(name)));
    if(!mine.length)continue;
    for(const row of mine)left.delete(row);
    const steps=(entry.steps||[]).map(step=>({title:step.title||"",note:/Materialet står under Deler/.test(step.note||"")?"":step.note||""}));
    groups.push({title:steps[0]?.title||"Lag delene",steps:steps.length>1||steps[0]?.note?steps:[],rows:mine});
  }
  if(left.size)groups.push({title:"Andre deler som lages",steps:[],rows:[...left]});
  return groups;
}

/* ---------- what is ticked off: one mark per build and line, so a line stays right when builds are added ---------- */
const marks=(row,builds)=>(row.sources?row.sources.map(s=>`${s.build}|${row.key}`):[row.key]).filter(Boolean);
export function isDone(row,done){return marks(row).every(mark=>done.has(mark))}
export function setDone(row,done,value){for(const mark of marks(row))value?done.add(mark):done.delete(mark)}
/** Which of the builds of a line are already ticked, when not all of them are. */
export function partly(row,done){
  if(!row.sources||isDone(row,done))return [];
  return row.sources.filter(s=>done.has(`${s.build}|${row.key}`)).map(s=>s.build);
}
export function progress(rows,done){return {done:rows.filter(row=>isDone(row,done)).length,total:rows.length}}

export function readStore(storage){
  try{
    const value=JSON.parse(storage?.getItem(STORE_KEY)||"{}");
    const strings=list=>Array.isArray(list)?list.filter(item=>typeof item==="string"):[];
    return {builds:strings(value?.builds),done:new Set(strings(value?.done)),hide:value?.hide===true};
  }catch{return {builds:[],done:new Set(),hide:false}}
}
export function writeStore(storage,{builds,done,hide}){
  try{storage?.setItem(STORE_KEY,JSON.stringify({builds,done:[...done],hide}));return true}catch{return false}
}

/** Coming from a project page: keep what is chosen of that project; a project with one build chooses it. */
export function chooseFrom(builds,chosen,project){
  const mine=builds.filter(build=>build.project===project||build.slug===project);
  if(!mine.length)return chosen;
  return mine.length===1?[mine[0].slug]:chosen.filter(slug=>mine.some(build=>build.slug===slug));
}

/** Safety lines that follow from what the build is and contains. */
export function safetyNotes(build,data){
  const notes=[];
  if(build.dive)notes.push("Dykkerutstyr: ikke bruk det under vann før det er trykktestet og kontrollert.");
  const text=buyItems(data).map(item=>`${item.name} ${item.note||""}`).join(" ");
  if(/li-ion|litium|21700|18650|li-?po\b|batteri(ene|er|et)? /i.test(text))notes.push("Litiumbatterier kan ta fyr. Sjekk sikring og poler, og lad under oppsyn.");
  return notes;
}
export const mustSee=item=>/^(ikke bygg|velg)/i.test(item?.title||"");

export function countText(row){return row.count===null||row.count===undefined?"":`${row.count} × `}

/** The shopping list as plain text, for a message or a note. */
export function listText(entries,done){
  const names=new Map(entries.map(e=>[e.build.slug,e.build.several&&!e.build.name.startsWith(e.build.projectTitle)?`${e.build.projectTitle} – ${e.build.name}`:e.build.name]));
  const lines=["Handleliste"];
  for(const {build,data} of entries){
    lines.push(`${names.get(build.slug)}${build.status?` (${build.status})`:""}`);
    if(!data)lines.push("  Mangler i listen: byggeplanen ble ikke hentet.");
    for(const item of data?.build?.before||[])if(mustSee(item))lines.push(`  ${item.title}`);
  }
  for(const group of shoppingList(entries)){
    lines.push("",group.name);
    for(const row of group.rows){
      lines.push(`[${isDone(row,done)?"x":" "}] ${countText(row)}${row.name}`);
      for(const source of row.sources){
        const who=entries.length>1?`${names.get(source.build)}: `:"";
        const text=[entries.length>1&&source.count!==null&&row.sources.length>1?`${source.count} stk.`:"",...source.notes].filter(Boolean).join(" ");
        if(who||text)lines.push(`      ${who}${text}`.trimEnd());
      }
    }
  }
  return lines.join("\n");
}
