import {pageHead,stateMessage} from "../shell/page-parts.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";
// The page #/projects/verksted: choose builds, then shop, make and pack. Reached with #/projects/verksted/<project> too.
import {listBuilds,printFiles,shoppingList,toolList,madeParts,otherBought,isDone,setDone,partly,progress,
  readStore,writeStore,chooseFrom,safetyNotes,mustSee,countText,listText} from "./verksted-core.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const TABS=[["handle","Handleliste"],["lag","Skal lages"],["verktoy","Verktøy"]];
const DOC_TITLE="Verksted";

export function verkstedPageHTML(){
  return `<main class="section vk" id="main" tabindex="-1">
    ${pageHead({crumb:{route:"/projects",label:"Prosjekter"},title:DOC_TITLE,lead:"Velg hva du skal bygge, og få handlelisten, delene som skal lages og verktøyet samlet."})}
    <div class="vk-layout">
      <details class="vk-pick"><summary>Velg bygg <span data-vk-count></span></summary><div data-vk-pick></div></details>
      <div class="vk-main" data-vk-main>${stateMessage({kind:"loading",text:"Laster …"})}</div>
    </div>
    <p class="vk-live" role="status" data-vk-live></p>
  </main>`;
}

function ensureStyles(){
  if(document.querySelector("link[data-vk-css]"))return Promise.resolve();
  const link=document.createElement("link");
  link.rel="stylesheet";link.href=new URL("../../assets/pages-verksted.css",import.meta.url).href;link.dataset.vkCss="";
  return new Promise(resolve=>{link.onload=link.onerror=resolve;document.head.append(link)});
}

const cache=new Map();
function loadBuild(slug){
  if(!cache.has(slug))cache.set(slug,fetch(new URL(`../../assets/builds/${slug}/build.json`,import.meta.url),{cache:"no-cache"})
    .then(response=>{if(!response.ok)throw new Error(String(response.status));return response.json()})
    .catch(error=>{cache.delete(slug);throw error}));
  return cache.get(slug);
}

export async function mountVerksted(app,{projects,from="",storage=(()=>{try{return localStorage}catch{return null}})()}){
  const root=app.querySelector("main.vk");
  if(!root)return;
  await ensureStyles();
  const builds=listBuilds(projects),known=new Set(builds.map(build=>build.slug));
  const state=readStore(storage);
  let chosen=state.builds.filter(slug=>known.has(slug)),tab="handle",turn=0,entries=[];
  if(from){
    chosen=chooseFrom(builds,chosen,from);
    history.replaceState(history.state,"","#/projects/verksted");
  }
  const pick=root.querySelector("[data-vk-pick]"),main=root.querySelector("[data-vk-main]"),live=root.querySelector("[data-vk-live]");
  const details=root.querySelector(".vk-pick"),wide=matchMedia("(min-width: 1000px)");
  let quiet=0;
  const say=text=>{live.textContent=text;clearTimeout(quiet);quiet=setTimeout(()=>{live.textContent=""},4000)};
  const save=()=>writeStore(storage,{builds:chosen,done:state.done,hide:state.hide});
  const fullName=build=>build.several&&!build.name.startsWith(build.projectTitle)?`${build.projectTitle} – ${build.name}`:build.name;
  const nameOf=slug=>fullName(builds.find(build=>build.slug===slug));

  /* ----- choosing ----- */
  function pickerHTML(){
    const groups=new Map();
    for(const build of builds){
      if(!groups.has(build.project))groups.set(build.project,[]);
      groups.get(build.project).push(build);
    }
    const box=(build,label,note)=>`<label class="vk-row"><input type="checkbox" data-vk-build="${esc(build.slug)}"${chosen.includes(build.slug)?" checked":""}><span><strong>${esc(label)}</strong>${note?`<small>${esc(note)}</small>`:""}</span></label>`;
    const block=items=>{
      const [first]=items,lead=String(first.status).split("·")[0].trim();
      return `<fieldset data-vk-project="${esc(first.project)}"${from===first.project?' class="is-from"':""}><legend${first.several?"":' class="vk-only"'}>${esc(first.projectTitle)}</legend>
        ${first.several?`<p class="vk-status">${esc(lead)}</p>${items.map(build=>box(build,build.name,build.group)).join("")}`:box(first,first.name,first.scrapped?"Vraket":lead)}</fieldset>`;
    };
    const lists=[...groups.values()],dropped=lists.filter(items=>items[0].scrapped);
    return `${lists.filter(items=>!items[0].scrapped).map(block).join("")}
      ${dropped.length?`<details class="vk-dropped"${dropped.some(items=>items.some(build=>chosen.includes(build.slug)))?" open":""}><summary>Vrakede prosjekter (${dropped.length})</summary>${dropped.map(block).join("")}</details>`:""}
      <button type="button" class="btn primary vk-ready" data-vk-ready${chosen.length?"":" hidden"}>Vis listene</button>`;
  }

  /* ----- what was chosen, with its warnings ----- */
  function buildHTML({build,data,failed},all){
    const project=projects.find(item=>item.slug===build.project),before=data?.build?.before||[],steps=data?.build?.steps?.length||0;
    const files=printFiles(project,build,all);
    const loud=before.filter(mustSee),rest=before.filter(item=>!mustSee(item));
    return `<li class="vk-build" data-vk-chosen="${esc(build.slug)}">
      <h2>${esc(fullName(build))}</h2>
      <p class="vk-status">${esc(build.scrapped&&!/^vraket/i.test(build.status)?`Vraket · ${build.status}`:build.status)}</p>
      ${failed?stateMessage({kind:"error",text:"Kunne ikke hente byggeplanen.",action:{label:"Prøv igjen",attributes:"data-vk-retry"}}):""}
      ${loud.map(item=>`<p class="vk-warn"><strong>${esc(item.title)}.</strong> ${esc(item.note||"")}</p>`).join("")}
      ${safetyNotes(build,data).map(text=>`<p class="vk-safety">${esc(text)}</p>`).join("")}
      ${rest.length?`<details class="vk-before"><summary>Les før du starter (${rest.length})</summary>${rest.map(item=>`<h3>${esc(item.title)}</h3><p>${esc(item.note||"")}</p>`).join("")}</details>`:""}
      ${build.price?`<p class="vk-price">Anslag i prosjektet: ${esc(build.price.replace(/^pris:\s*/i,""))}</p>`:""}
      <p class="vk-links">
        <a class="btn" href="./assets/builds/index.html?modell=${esc(build.slug)}" target="_blank" rel="noopener">${steps?`Bygg steg for steg (${steps})`:"Åpne i 3D"}</a>
        ${files.map(file=>`<a class="btn" href="${esc(file.href)}" download>${esc(file.label)}</a>`).join("")}
        <a class="vk-link" href="#/projects/${encodeURIComponent(build.project)}">Prosjektsiden</a>
      </p></li>`;
  }

  /* ----- lists ----- */
  const many=()=>entries.length>1;
  function lineHTML(row,extra){
    const done=isDone(row,state.done),part=partly(row,state.done);
    return `<li class="vk-item${done?" is-done":""}"><label class="vk-row"><input type="checkbox" data-vk-row="${esc(row.key)}"${done?" checked":""}><span>
      <strong>${countText(row)}${esc(row.name)}</strong>${extra}
      ${part.length?`<small class="vk-partly">Huket av for ${esc(part.map(nameOf).join(", "))}, ikke for resten</small>`:""}</span></label></li>`;
  }
  function sourcesHTML(row){
    const lines=row.sources.map(source=>{
      const note=source.notes.join(" "),amount=many()&&row.sources.length>1&&source.count!==null?`${source.count} stk. `:"";
      if(!many())return note?`<small>${esc(note)}</small>`:"";
      return `<small><b>${esc(nameOf(source.build))}</b>${amount||note?" · ":""}${esc(amount+note)}</small>`;
    }).join("");
    return lines+(row.model?'<small class="vk-from">Antall talt i 3D-modellen</small>':"");
  }
  const rows=new Map();
  function remember(list){for(const row of list)rows.set(row.key,row);return list}

  function toolbar(kind,extra=""){
    return `<div class="vk-bar"><p class="vk-progress"><span data-vk-progress="${kind}"></span><progress data-vk-meter="${kind}" max="1" value="0"></progress></p>
      <label class="vk-row vk-hide"><input type="checkbox" data-vk-hide${state.hide?" checked":""}><span>Skjul det som er huket av</span></label>
      <div class="vk-actions">${extra}<button type="button" class="btn" data-vk-print>Skriv ut</button><button type="button" class="btn" data-vk-reset="${kind}">Fjern avhuking</button></div></div>`;
  }
  function choiceNotes(){
    const per=new Map();
    for(const {build} of entries)per.set(build.projectTitle,(per.get(build.projectTitle)||0)+1);
    return [...per].filter(([,n])=>n>1).map(([title])=>`<p class="vk-warn">Du har valgt flere bygg fra ${esc(title)}. Antallene legges sammen, så sjekk at de ikke er alternativer til hverandre.</p>`).join("");
  }
  function shopHTML(){
    const groups=shoppingList(entries);
    if(!groups.length)return stateMessage({text:"Byggeplanen har ingen innkjøpsliste."});
    groups.forEach(group=>remember(group.rows));
    const other=entries.map(({build,data})=>{
      const list=otherBought(data);
      return list.length?`<details class="vk-other"><summary>Flere kjøpte deler i 3D-modellen${many()?` for ${esc(fullName(build))}`:""} (${list.length})</summary><p>Disse har ikke handlenavn og kan stå i lista over fra før.</p><ul>${list.map(item=>`<li>${item.count>1?`${item.count} × `:""}${esc(item.name)}</li>`).join("")}</ul></details>`:"";
    }).join("");
    return `${toolbar("handle",`<button type="button" class="btn primary" data-vk-copy>Kopier</button>${navigator.share?'<button type="button" class="btn" data-vk-share>Del</button>':""}`)}
      ${choiceNotes()}
      <p class="vk-note">Priser og butikker står slik byggeplanen har skrevet dem, og er ikke lagt sammen.</p>
      ${groups.map(group=>`<section class="vk-group"><h3>${esc(group.name)}</h3><ul>${group.rows.map(row=>lineHTML(row,sourcesHTML(row))).join("")}</ul></section>`).join("")}
      ${other}`;
  }
  function makeHTML(){
    const blocks=entries.map(entry=>{
      const groups=madeParts(entry);
      if(!groups.length)return "";
      return `<section class="vk-group">${many()?`<h3>${esc(fullName(entry.build))}</h3>`:""}${groups.map(group=>{
        remember(group.rows);
        return `<div class="vk-step"><h4>${esc(group.title)}</h4><ul>${group.rows.map(row=>lineHTML(row,
          `<small>${esc([row.how,row.material,row.from].filter(Boolean).join(" · "))}</small>`)).join("")}</ul>
          ${group.steps.length?`<details><summary>Fremgangsmåte</summary><ol>${group.steps.map(step=>`<li><b>${esc(step.title)}</b>${step.note?`<span>${esc(step.note)}</span>`:""}</li>`).join("")}</ol></details>`:""}</div>`;
      }).join("")}</section>`;
    }).join("");
    return blocks?`${toolbar("lag")}${blocks}`:stateMessage({text:"Ingen deler skal printes eller sages til det du har valgt."});
  }
  function toolsHTML(){
    const list=remember(toolList(entries));
    if(!list.length)return stateMessage({text:"Byggeplanen har ingen verktøyliste."});
    return `${toolbar("verktoy")}<ul class="vk-tools">${list.map(row=>lineHTML(row,
      (many()?`<small>${esc(row.sources.map(s=>nameOf(s.build)).join(", "))}</small>`:"")+row.sources.flatMap(s=>s.notes).map(n=>`<small>${esc(n)}</small>`).join(""))).join("")}</ul>`;
  }

  function counts(){
    for(const [kind] of TABS){
      const panel=main.querySelector(`#vk-panel-${kind}`);
      if(!panel)continue;
      const list=[...panel.querySelectorAll("[data-vk-row]")].map(input=>rows.get(input.dataset.vkRow));
      const {done,total}=progress(list,state.done);
      const text=panel.querySelector("[data-vk-progress]"),meter=panel.querySelector("[data-vk-meter]");
      if(text)text.textContent=`${done} av ${total} ${kind==="handle"?"kjøpt eller i hus":kind==="lag"?"laget":"funnet frem"}`;
      if(meter){meter.value=total?done/total:0;meter.setAttribute("aria-label",text.textContent)}
      main.querySelector(`#vk-tab-${kind} span`).textContent=!total?"":total-done?` ${total-done}`:" ✓";
    }
  }

  function draw(){
    rows.clear();
    const ready=pick.querySelector("[data-vk-ready]");
    if(ready)ready.hidden=!entries.length;
    root.querySelector("[data-vk-count]").textContent=chosen.length?`(${chosen.length} valgt)`:"";
    if(!entries.length){
      main.innerHTML=`<div class="vk-empty">${stateMessage({title:"Velg et bygg",text:"Huk av det du skal lage. Har et prosjekt flere varianter, velger du den du går for. Valg og avhuking lagres bare i denne nettleseren."})}</div>`;
      return;
    }
    // Nothing fetched: the message by each build says it, and there are no lists to show.
    if(entries.every(entry=>entry.failed)){main.innerHTML=`<ul class="vk-chosen">${entries.map(entry=>buildHTML(entry,builds)).join("")}</ul>`;return}
    const html={handle:shopHTML(),lag:makeHTML(),verktoy:toolsHTML()};
    const missing=entries.filter(entry=>entry.failed);
    if(missing.length)for(const id of Object.keys(html))html[id]=`<p class="vk-warn">Listen mangler ${esc(missing.map(entry=>fullName(entry.build)).join(", "))}, fordi byggeplanen ikke ble hentet.</p>${missing.length<entries.length?html[id]:""}`;
    main.innerHTML=`<ul class="vk-chosen">${entries.map(entry=>buildHTML(entry,builds)).join("")}</ul>
      <div class="vk-tabs tabs" role="tablist" aria-label="Lister">${TABS.map(([id,label])=>`<button type="button" role="tab" id="vk-tab-${id}" aria-controls="vk-panel-${id}" aria-selected="${id===tab}" tabindex="${id===tab?0:-1}">${label}<span></span></button>`).join("")}</div>
      ${TABS.map(([id])=>`<div role="tabpanel" id="vk-panel-${id}" class="vk-panel${state.hide?" vk-hidedone":""}" aria-labelledby="vk-tab-${id}" tabindex="0"${id===tab?"":" hidden"}>${html[id]}</div>`).join("")}
      <p class="vk-note">Valg og avhuking lagres bare i denne nettleseren. <button type="button" class="vk-link" data-vk-clear>Nullstill alt</button></p>`;
    counts();
  }

  async function refresh(){
    const mine=++turn,picked=builds.filter(build=>chosen.includes(build.slug));
    const next=await Promise.all(picked.map(build=>loadBuild(build.slug).then(data=>({build,data}),()=>({build,data:null,failed:true}))));
    if(mine!==turn||!root.isConnected)return;
    entries=next;draw();
  }

  function select(id,focus){
    tab=id;
    for(const button of main.querySelectorAll('[role="tab"]')){
      const on=button.id===`vk-tab-${id}`;
      button.setAttribute("aria-selected",String(on));button.tabIndex=on?0:-1;
      main.querySelector(`#${button.getAttribute("aria-controls")}`).hidden=!on;
      if(on&&focus)button.focus();
    }
  }
  const tick=(input,value)=>{
    const row=rows.get(input.dataset.vkRow);
    input.checked=value;setDone(row,state.done,value);
    const item=input.closest(".vk-item");item.classList.toggle("is-done",value);
    item.querySelector(".vk-partly")?.remove();
  };

  root.addEventListener("change",event=>{
    const input=event.target;
    if(input.dataset.vkBuild){
      chosen=builds.map(build=>build.slug).filter(slug=>slug===input.dataset.vkBuild?input.checked:chosen.includes(slug));
      save();refresh();
    }else if(input.dataset.vkRow){
      tick(input,input.checked);save();counts();
      // A line that disappears must not take the keyboard's place with it.
      if(state.hide&&input.checked)main.querySelector(`#vk-tab-${tab}`).focus({preventScroll:true});
    }else if(input.hasAttribute("data-vk-hide")){
      state.hide=input.checked;save();
      for(const panel of main.querySelectorAll(".vk-panel"))panel.classList.toggle("vk-hidedone",state.hide);
      for(const other of main.querySelectorAll("[data-vk-hide]"))other.checked=state.hide;
    }
  });
  root.addEventListener("click",async event=>{
    const button=event.target.closest("button");
    if(!button)return;
    if(button.getAttribute("role")==="tab")select(button.id.replace("vk-tab-",""));
    else if(button.hasAttribute("data-vk-ready")){details.open=false;main.querySelector('[role="tab"][aria-selected="true"]')?.focus({preventScroll:true});main.scrollIntoView({block:"start"})}
    else if(button.hasAttribute("data-vk-print"))window.print();
    else if(button.hasAttribute("data-vk-retry"))refresh();
    else if(button.hasAttribute("data-vk-copy")){
      try{await navigator.clipboard.writeText(listText(entries,state.done));say("Handlelisten er kopiert.")}
      catch{say("Kunne ikke kopiere. Bruk Skriv ut i stedet.")}
    }else if(button.hasAttribute("data-vk-share")){
      try{await navigator.share({title:"Handleliste",text:listText(entries,state.done)})}catch{/* The visitor closed the sheet. */}
    }else if(button.dataset.vkReset){
      const inputs=[...main.querySelectorAll(`#vk-panel-${button.dataset.vkReset} [data-vk-row]`)].filter(input=>input.checked||partly(rows.get(input.dataset.vkRow),state.done).length);
      if(!inputs.length){say("Ingenting er huket av.");return}
      if(!confirm("Fjerne all avhuking i denne listen?"))return;
      for(const input of inputs)tick(input,false);
      save();counts();
    }else if(button.hasAttribute("data-vk-clear")){
      if(!confirm("Nullstille valg og all avhuking?"))return;
      state.done.clear();state.hide=false;chosen=[];save();
      pick.innerHTML=pickerHTML();details.open=true;refresh();
    }
  });
  root.addEventListener("keydown",event=>{
    const button=event.target.closest?.('[role="tab"]');
    if(!button)return;
    const i=TABS.findIndex(([id])=>button.id===`vk-tab-${id}`),next={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:TABS.length-1}[event.key];
    if(next===undefined)return;
    event.preventDefault();select(TABS[(next+TABS.length)%TABS.length][0],true);
  });
  // Beside the lists on a wide screen the picker is always open.
  const fit=()=>{if(wide.matches)details.open=true};
  wide.addEventListener("change",fit);

  pick.innerHTML=pickerHTML();
  details.open=wide.matches||!chosen.length||Boolean(from&&!chosen.length);
  if(from){
    save();
    const mine=pick.querySelector(".is-from");
    if(mine&&!mine.querySelector("input:checked")){details.open=true;mine.querySelector("input").focus()}
  }
  await refresh();
}
