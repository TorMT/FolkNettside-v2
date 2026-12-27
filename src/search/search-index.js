// The index behind the search dialog. Words are compared without accents and with æ→ae, ø→o and å→a, so a
// keyboard without æøå works; Norwegian and English words find each other, and one slip of the finger
// is forgiven when nothing else matches.
function normalize(value){
  return String(value??"")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g,"")
    .toLowerCase()
    .replace(/æ/g,"ae").replace(/ø/g,"o")
    .replace(/[^a-z0-9]+/g," ")
    .trim();
}

const SYNONYMS=[
  "dykk dykking dive diving","kart map","kretskort pcb gerber","tannhjul gear gir","termodynamikk thermodynamics",
  "stromning stromming flow","krystall krystaller crystal","periodesystem periodesystemet periodic",
  "molekyl molekyler molecule","kjemi chemistry","eksamen exam","oving exercise","forelesning lecture",
  "notater notes","fasit solution losning","motstand resistance","propell propeller propulsion propulsjon",
  "styrke strength structure","skrog hull","stabilitet stability hydrostatikk hydrostatics","prosjekt prosjekter project",
  "verktoy tool tools","brygging brewing","innstillinger settings","kontakt contact","spill game",
  "ferdig fullfort completed","vraket scrapped","pagaende ongoing","fag emne course","bilder photos images"
].map(line=>line.split(" "));

function entry({type,title,subtitle="",keywords=[],route,meta={}}){
  return {
    type,title,subtitle,route,meta,
    titleText:normalize(title),subtitleText:normalize(subtitle),
    haystack:" "+normalize([title,subtitle,...keywords].join(" "))+" "
  };
}

// When two entries are the same thing, the one that goes straight there is kept.
const PRIORITY={page:0,tool:1,diverse:2,project:3};
function withoutRepeats(entries,demoRoutes){
  const kept=[],byRoute=new Map(),byTitle=new Map();
  const ranked=entries.map((item,order)=>({item,order}))
    .sort((a,b)=>(PRIORITY[a.item.type]??9)-(PRIORITY[b.item.type]??9)||a.order-b.order);
  for(const {item,order} of ranked){
    const shared=item.type in PRIORITY;
    let same=byRoute.get(item.route)||(shared?byTitle.get(item.titleText):undefined);
    // A project page about a tool ("Periodesystemet") beside the tool itself ("Periodesystem").
    const target=item.type==="project"&&byRoute.get(demoRoutes.get(item.route));
    if(!same&&target&&target.item.type==="tool"&&item.titleText.startsWith(target.item.titleText))same=target;
    if(same){same.item.haystack+=item.haystack.slice(1);continue}
    const slot={item,order};
    kept.push(slot);byRoute.set(item.route,slot);
    if(shared)byTitle.set(item.titleText,slot);
  }
  return kept.sort((a,b)=>a.order-b.order).map(slot=>slot.item);
}

export function buildSearchIndex({semesters=[],projects=[],tools=[],diverse=[],pages=[]}={}){
  const entries=[];

  for(const page of pages){
    entries.push(entry({type:"page",title:page.label,subtitle:page.text||"",keywords:page.keywords||[],route:page.route}));
  }

  for(const module of diverse){
    entries.push(entry({
      type:"diverse",
      title:module.title,
      subtitle:module.category||"Diverse",
      keywords:[module.summary,module.status,module.short],
      route:module.route||"/diverse",
      meta:{moduleId:module.id,status:module.status,legacyUrl:module.legacyUrl||null}
    }));
  }

  for(const tool of tools){
    if(!tool.route)continue;
    entries.push(entry({
      type:"tool",
      title:tool.title,
      subtitle:tool.category||"Verktøy",
      keywords:[tool.summary,...(tool.keywords||[])],
      route:tool.route,
      meta:{toolId:tool.id}
    }));
  }

  for(const project of projects){
    entries.push(entry({
      type:"project",
      title:project.title,
      subtitle:project.scrapped?.length?"Vraket prosjekt":project.type==="physical"?"Bygget prosjekt":"Prosjekt",
      keywords:[project.summary,project.status,project.type,...(project.skills||[]),...(project.tools||[])],
      route:`/projects/${encodeURIComponent(project.slug)}`,
      meta:{slug:project.slug,projectType:project.type}
    }));
  }

  for(const semester of semesters){
    for(const course of semester.courses||[]){
      entries.push(entry({
        type:"course",
        title:`${course.code} · ${course.title}`,
        subtitle:semester.label,
        keywords:[course.code,course.title,course.description,...(course.tags||[])],
        route:`/courses/${semester.id}/${encodeURIComponent(course.code)}`,
        meta:{semester:semester.id,courseCode:course.code}
      }));

      (course.resources||[]).forEach((resource,index)=>{
        entries.push(entry({
          type:"resource",
          title:resource.label||resource.name,
          subtitle:[course.title||course.code,resource.section,(resource.folders||[]).join(" / ")].filter(Boolean).join(" · "),
          keywords:[
            resource.name,resource.kind,resource.relativePath,resource.section,
            ...(resource.folders||[]),course.code,course.title
          ],
          route:`/viewer/${semester.id}/${encodeURIComponent(course.code)}/${index}`,
          meta:{semester:semester.id,courseCode:course.code,resourceIndex:index,kind:resource.kind}
        }));
      });
    }
  }
  return withoutRepeats(entries,new Map(projects.filter(project=>project.demoRoute)
    .map(project=>[`/projects/${encodeURIComponent(project.slug)}`,project.demoRoute])));
}

/** True when the two words differ by at most `limit` slips (changed, missing, extra or swapped letters). */
export function closeWords(a,b,limit){
  if(Math.abs(a.length-b.length)>limit)return false;
  let before=null,row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const next=[i];
    let best=i;
    for(let j=1;j<=b.length;j++){
      let cost=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));
      if(before&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])cost=Math.min(cost,before[j-2]+1);
      next.push(cost);
      if(cost<best)best=cost;
    }
    if(best>limit)return false;
    before=row;row=next;
  }
  return row[b.length]<=limit;
}

const vocabularies=new WeakMap();
function vocabulary(index){
  if(!vocabularies.has(index)){
    const words=new Set();
    for(const item of index)for(const word of item.haystack.split(" "))if(word.length>2)words.add(word);
    vocabularies.set(index,[...words]);
  }
  return vocabularies.get(index);
}

/** The ways one typed word can be found: itself, the same word written another way, or a near miss. */
function forms(index,token){
  const own=new Set([token]);
  // "oeving" and "aa" for ø and å, and "oving3" for "Øving 3".
  own.add(token.replace(/oe/g,"o").replace(/aa/g,"a"));
  const numbered=token.match(/^([a-z]{3,})(\d{1,2})$/);
  if(numbered)own.add(numbered[1]+" "+numbered[2]);
  const others=new Set();
  for(const word of own)for(const group of SYNONYMS)
    if(group.some(item=>item===word||(word.length>4&&item.startsWith(word))))for(const item of group)if(!own.has(item))others.add(item);
  const list=[...[...own].map(text=>({text,kind:"own"})),...[...others].map(text=>({text,kind:"synonym"}))];
  if(token.length<4||/\d/.test(token)||index.some(item=>list.some(form=>matches(item.haystack,form))))return list;
  const limit=token.length>7?2:1;
  for(const word of vocabulary(index)){
    // Compared with the whole word and with its start, as the word may not be typed out yet.
    if(closeWords(token,word,limit)||(word.length>token.length&&closeWords(token,word.slice(0,token.length),limit)))
      list.push({text:word,kind:"typo"});
    if(list.length>40)break;
  }
  return list;
}
// Other people's words must start a word; the visitor's own may stand anywhere, as in a file name.
function matches(text,form){return text.includes(form.kind==="own"?form.text:" "+form.text)}

function scoreForm(item,{text,kind}){
  if(!matches(item.haystack,{text,kind}))return 0;
  const title=" "+item.titleText+" ";
  if(kind!=="own")return title.includes(" "+text)?(kind==="synonym"?5:4):1;
  if(item.titleText===text)return 30;
  if(title.includes(" "+text+" "))return 16;
  if(title.includes(" "+text))return 12;
  if(title.includes(text))return 8;
  if(item.subtitleText.includes(text))return 4;
  return item.haystack.includes(" "+text)?3:2;
}

const TYPE_BONUS={page:6,tool:5,course:5,project:4,diverse:4,resource:0};

export function searchIndex(index,query,{limit=12}={}){
  const normalized=normalize(query);
  if(!normalized)return [];
  const tokens=normalized.split(" ").map(token=>forms(index,token));
  const results=[];
  for(let order=0;order<index.length;order++){
    const item=index[order];
    let score=0;
    for(const list of tokens){
      let best=0;
      for(const form of list){const value=scoreForm(item,form);if(value>best)best=value}
      if(!best){score=-1;break}
      score+=best;
    }
    if(score<0)continue;
    const title=item.titleText;
    if(title===normalized)score+=100;
    else if(title.startsWith(normalized))score+=45;
    else if(title.includes(normalized))score+=25;
    score+=TYPE_BONUS[item.type]??0;
    results.push({item,order,score});
  }
  return results
    .sort((a,b)=>b.score-a.score||a.item.titleText.length-b.item.titleText.length||a.order-b.order)
    .slice(0,limit)
    .map(result=>result.item);
}
