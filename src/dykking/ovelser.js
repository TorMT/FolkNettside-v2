// The training sessions under #/dykking/ovelser, on three levels: one session open at a time, a drawing that moves while it is open,
// a local record of when each session was practised, and a print of one session on an A5 page.
import {partHTML,esc,animate} from "./dive-part.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {SOURCE,SAFETY,LEVELS,ALL_SESSIONS,SHOTS,levelOf} from "./ovelser-data.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {EXPERIENCE_DIVES} from "./ovelser-p2.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {readPortal,noteLevel,noteVisit} from "./portal-progress.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {figureFor} from "./ovelser-figures.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {FIGURES,linkHTML} from "./portal-links.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";

const KEY="folknettside.dykking-ovelser";
/** The drills that other pages link straight to, and the session each one is in. */
export const DRILL_HOME={smb:"opp-ned",maske:"grunnferdigheter"};
const DATE=/^\d{4}-\d{2}-\d{2}$/;

/** The practice record. Broken or blocked storage gives an empty record, never an error. */
export function readDone(storage=globalThis.localStorage){
  try{
    const data=JSON.parse(storage.getItem(KEY)??"{}");
    if(!data||typeof data!=="object"||Array.isArray(data))return{};
    const known=new Set(ALL_SESSIONS.map(item=>item.id)),done={};
    for(const[id,date]of Object.entries(data)){
      if(known.has(id)&&typeof date==="string"&&DATE.test(date)&&!Number.isNaN(Date.parse(date)))done[id]=date;
    }
    return done;
  }catch{return{}}
}
/** Returns false when the browser will not keep the record. */
export function writeDone(done,storage=globalThis.localStorage){
  try{storage.setItem(KEY,JSON.stringify(done));return true}catch{return false}
}
/** Today's date in the reader's own time zone, as YYYY-MM-DD. */
export function today(now=new Date()){
  const p=n=>String(n).padStart(2,"0");
  return `${now.getFullYear()}-${p(now.getMonth()+1)}-${p(now.getDate())}`;
}
const shown=date=>new Date(`${date}T12:00:00`).toLocaleDateString("nb-NO",{day:"numeric",month:"long",year:"numeric"});

const picture=id=>`./assets/scenes/ovelse-${esc(id)}.webp`;
// data-fallback is the picture to show while the session has none of its own.
const imageHTML=(id,cls)=>`<img class="${cls}" src="${picture(id)}"${SHOTS[id]?` data-fallback="${picture(SHOTS[id].near)}"`:""} alt="" width="480" height="300" loading="lazy" decoding="async">`;
const INSTRUCTOR="Bare med instruktør";

function sessionHTML(item,index,level){
  const n=index+1,id=`dy-ov-${item.id}`;
  const figure=figureFor(item.id);
  const foot=level.own?`${SAFETY} ${level.own}`:`${SAFETY} Kilde: ${SOURCE.title}, nivå 1.`;
  return `<li class="dy-ov" data-ov="${esc(item.id)}">
    <h2 class="dy-ov-head"><button type="button" class="dy-ov-toggle" id="${id}-button" aria-expanded="false" aria-controls="${id}-panel">
      <span class="dy-ov-no">${n}</span><span class="dy-ov-title">${esc(item.title)}</span><span class="dy-ov-depth">${esc(item.depth)}${item.instructor?`<span class="dy-ov-instr">${INSTRUCTOR}</span>`:""}</span>${imageHTML(item.id,"dy-ov-still")}
    </button></h2>
    <div class="dy-ov-panel" id="${id}-panel" role="region" aria-labelledby="${id}-button" hidden>
      <article class="dy-ov-session dy-ov-print-target">
        <div class="dy-ovelser-drill" data-dy-drill="${esc(item.id)}" data-dy-drills="${esc(item.drills.join(","))}"></div>
        ${figure?"":imageHTML(item.id,"dy-ov-shot")}
        <h3 class="dy-ov-print-only">${level.name}, ${n}. ${esc(item.title)}</h3>
        ${item.instructor?`<p class="dy-ov-print-only"><strong>${INSTRUCTOR}.</strong></p>`:""}
        <p class="dy-ov-goal">${esc(item.goal)}</p>
        <dl class="dy-ov-facts">
          <div><dt>Må du kunne fra før</dt><dd>${esc(item.before)}</dd></div>
          <div><dt>Sted og dybde</dt><dd>${esc(item.place)}<span class="dy-ov-print-only"> ${esc(item.depth)}.</span></dd></div>
        </dl>
        ${figure?`<figure class="dy-ov-fig" data-fig="${esc(item.id)}">
          ${figure.svg}
          <figcaption><span>${esc(item.picture)}</span>
            <button type="button" class="dy-button dy-ov-pause" aria-pressed="false">Pause</button></figcaption>
        </figure>`:""}
        <h3>Oppvarming</h3><p>${esc(item.warmup)}</p>
        <h3>Øvelse</h3><ol class="dy-ov-steps">${item.steps.map(step=>`<li>${esc(step)}</li>`).join("")}</ol>
        <h3>Vanlige feil</h3><ul class="dy-ov-mistakes">${item.mistakes.map(m=>`<li><strong>${esc(m.feil)}</strong> ${esc(m.gjor)}</li>`).join("")}</ul>
        <h3>Spørsmål etterpå</h3><ol class="dy-ov-questions">${item.questions.map(q=>`<li>${esc(q)}</li>`).join("")}</ol>
        <p class="dy-ov-print-only dy-ov-print-foot">${esc(foot)}</p>
      </article>
      <ul class="dy-crosslinks" aria-label="Se det i en figur">${(FIGURES[item.id]||[]).map(([part,del,name])=>`<li>${linkHTML(part,del,`Se figuren: ${name}`)}</li>`).join("")}</ul>
      <div class="dy-ov-actions">
        <button type="button" class="dy-button is-main dy-ov-done">Øvd på</button>
        <p class="dy-ov-last" role="status"></p>
        <button type="button" class="dy-button dy-ov-undo" hidden>Fjern</button>
        <button type="button" class="dy-button dy-ov-print">Skriv ut til wetnotes</button>
      </div>
    </div>
  </li>`;
}

const courseHTML=level=>level.course?`<div class="dy-ov-course">
    <p class="dy-ov-gives">${esc(level.course.gives)}</p>
    <p>${esc(level.course.needs)}</p>
    <p><a href="${esc(level.course.url)}" rel="noopener">${level.name} hos Norges Dykkeforbund</a></p>
    <p>${esc(level.own)}</p>
  </div>`:"";

const experienceHTML=`<div class="dy-ov-experience">
    <h2>Natt, strøm, båt og vrak</h2>
    <p>Erfaringsdykk på P2, med instruktør. Listene er våre egne huskelister.</p>
    ${EXPERIENCE_DIVES.map(dive=>`<section><h3>${esc(dive.title)}</h3><ul>${dive.items.map(item=>`<li>${esc(item)}</li>`).join("")}</ul>${dive.piece?linkHTML("teknikk",dive.piece,`Teknikk: ${dive.title.toLowerCase()}`):""}</section>`).join("")}
  </div>`;

export function pageHTML(chosen=readPortal().level){
  const current=LEVELS.some(level=>level.id===chosen)?chosen:"p1";
  const body=`<div class="dy-ov-levels" role="tablist" aria-label="Velg nivå">${LEVELS.map(level=>`<button type="button" role="tab" id="dy-ov-tab-${level.id}" aria-controls="dy-ov-level-${level.id}" aria-selected="${level.id===current}" tabindex="${level.id===current?0:-1}" data-level="${level.id}"><b>${level.name}</b> <span>${level.short}</span> <small data-count="${level.id}">0 av ${level.sessions.length}</small></button>`).join("")}</div>
    ${LEVELS.map(level=>`<section class="dy-ov-ladder" role="tabpanel" id="dy-ov-level-${level.id}" aria-labelledby="dy-ov-tab-${level.id}"${level.id===current?"":" hidden"}>
      ${courseHTML(level)}
      <p class="dy-ov-next" data-next="${level.id}"></p>
      <ol class="dy-ov-list">${level.sessions.map((item,i)=>sessionHTML(item,i,level)).join("")}</ol>
      ${level.id==="p2"?experienceHTML:""}
    </section>`).join("")}
    <section class="dy-ov-intro">
      <p>${esc(SAFETY)}</p>
      <p>Øktene på P1 bygger på <a href="${esc(SOURCE.url)}" rel="noopener">${esc(SOURCE.title)}</a>. Teksten her er skrevet på nytt.</p>
    </section>`;
  return partHTML({id:"ovelser",title:"Øvelser",lead:"Tre nivåer, fra pust til å lede et dykk. Ta én økt om gangen, alltid med makker.",body});
}

export function mount(root,{del=""}={}){
  const storage=globalThis.localStorage;
  let done=readDone(storage);
  let open=null,anim=null,paused=false,level=readPortal(storage).level||"p1";

  // What comes next on each level, and how far along the reader is.
  const paintLevels=()=>{
    LEVELS.forEach((item,i)=>{
      const count=item.sessions.filter(session=>done[session.id]).length,at=item.sessions.findIndex(session=>!done[session.id]);
      const badge=root.querySelector(`[data-count="${item.id}"]`),next=root.querySelector(`[data-next="${item.id}"]`);
      if(badge)badge.textContent=`${count} av ${item.sessions.length}`;
      if(!next)return;
      const after=LEVELS[i+1];
      next.innerHTML=at>=0?`<button type="button" class="dy-button" data-open="${item.sessions[at].id}">${count?"Neste":"Start med"}: ${at+1}. ${esc(item.sessions[at].title)}</button>`
        :`<span>Alle øktene på ${item.name} er øvd på.</span>${after?` <button type="button" class="dy-button" data-to="${after.id}">Se ${after.name}</button>`:""}`;
    });
  };
  const showLevel=(id,{keep=false,focus=false}={})=>{
    level=id;
    for(const item of LEVELS){
      const on=item.id===id,tab=root.querySelector(`[data-level="${item.id}"]`),panel=root.querySelector(`#dy-ov-level-${item.id}`);
      tab?.setAttribute("aria-selected",String(on));if(tab)tab.tabIndex=on?0:-1;
      if(on&&focus)tab?.focus();
      if(panel)panel.hidden=!on;
    }
    if(keep)noteLevel(id,storage);
  };
  // The reader chose a level: close what was open, remember it, and put it in the address.
  const choose=(id,focus)=>{
    if(open)setOpen(null);
    showLevel(id,{keep:true,focus});
    const found=LEVELS.find(item=>item.id===id);
    noteVisit("ovelser",id,`${found.name} ${found.short}`,storage);
    globalThis.history?.replaceState(history.state,"",`#/dykking/ovelser?del=${id}`);
  };

  const card=id=>root.querySelector(`.dy-ov[data-ov="${id}"]`);
  const figureOf=id=>card(id)?.querySelector(".dy-ov-fig");

  const paint=id=>{
    const c=card(id);if(!c)return;
    const date=done[id],last=c.querySelector(".dy-ov-last");
    c.querySelector(".dy-ov-undo").hidden=!date;
    last.textContent=date?`Sist øvd ${shown(date)}`:"Ikke øvd ennå";
    const state=c.querySelector(".dy-ov-toggle");
    state.dataset.done=date?"yes":"no";
  };
  const paintAll=()=>{ALL_SESSIONS.forEach(item=>paint(item.id));paintLevels()};

  const stopAnim=()=>{anim?.stop();anim=null};
  const startAnim=id=>{
    stopAnim();
    const fig=figureOf(id),drawing=figureFor(id);
    if(!fig||!drawing)return; // the sessions on P2 and P3 have a picture instead
    const svg=fig.querySelector("svg");
    paused=false;
    const pause=fig.querySelector(".dy-ov-pause");
    pause.setAttribute("aria-pressed","false");pause.textContent="Pause";
    anim=animate(fig,t=>drawing.draw(svg,t));
  };

  const setOpen=id=>{
    if(open===id)id=null;
    open=id;
    for(const li of root.querySelectorAll(".dy-ov")){
      const on=li.dataset.ov===id,button=li.querySelector(".dy-ov-toggle"),panel=li.querySelector(".dy-ov-panel");
      button.setAttribute("aria-expanded",String(on));panel.hidden=!on;
    }
    stopAnim();
    if(id)startAnim(id);
  };

  const onClick=event=>{
    const target=event.target.closest?.("button");if(!target)return;
    if(target.dataset.level){choose(target.dataset.level);return}
    if(target.dataset.to){choose(target.dataset.to,true);return}
    if(target.dataset.open){if(open!==target.dataset.open)setOpen(target.dataset.open);card(target.dataset.open)?.scrollIntoView({block:"start"});return}
    const id=target.closest(".dy-ov")?.dataset.ov;
    if(target.classList.contains("dy-ov-toggle")){setOpen(id);return}
    if(!id)return;
    if(target.classList.contains("dy-ov-done")){
      done={...done,[id]:today()};
      if(!writeDone(done,storage))card(id).querySelector(".dy-ov-last").textContent="Kunne ikke lagres i nettleseren. Øvelsen er bare vist her.";
      paint(id);paintLevels();return;
    }
    if(target.classList.contains("dy-ov-undo")){
      const next={...done};delete next[id];done=next;
      writeDone(done,storage);paint(id);paintLevels();return;
    }
    if(target.classList.contains("dy-ov-pause")){
      paused=!paused;anim?.setPaused(paused);
      target.setAttribute("aria-pressed",String(paused));target.textContent=paused?"Spill av":"Pause";
      return;
    }
    if(target.classList.contains("dy-ov-print")){printSession(id);return}
  };

  const onKey=event=>{
    const at=LEVELS.findIndex(item=>item.id===event.target.dataset?.level);
    if(at<0)return;
    const to={ArrowRight:at+1,ArrowLeft:at-1,Home:0,End:LEVELS.length-1}[event.key];
    if(to===undefined)return;
    event.preventDefault();choose(LEVELS[(to+LEVELS.length)%LEVELS.length].id,true);
  };
  const fallback=event=>{
    const img=event.target,other=img?.dataset?.fallback;
    if(other){delete img.dataset.fallback;img.src=other}
  };

  // Only the open session is printed. It is copied to a sheet at the end of the body, because the
  // page's own layout would otherwise leave blank pages behind. The sheet goes when the dialog closes.
  const printSession=id=>{
    const c=card(id);if(!c)return;
    const html=document.documentElement,sheet=document.createElement("div");
    sheet.className="dy-ov-sheet";
    const copy=c.querySelector(".dy-ov-print-target").cloneNode(true);
    copy.classList.add("dy-ov-print");
    sheet.append(copy);document.body.append(sheet);
    const clear=()=>{html.classList.remove("dy-ov-printing");sheet.remove();removeEventListener("afterprint",clear)};
    html.classList.add("dy-ov-printing");
    addEventListener("afterprint",clear);
    print();
  };

  // A link may name a level, a session, or one of the drills inside it.
  const drill=Object.hasOwn(DRILL_HOME,del)?del:"",session=drill?DRILL_HOME[drill]:ALL_SESSIONS.some(item=>item.id===del)?del:"";
  const linked=LEVELS.some(item=>item.id===del)?del:session?levelOf(session).id:"";

  // The animated drills come from another module. Without it, the small drawing stays in view.
  let alive=true,stopDrills=null;
  import("./driller.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7").then(module=>{
    if(!alive||typeof module.mountDrills!=="function")return;
    const stop=module.mountDrills(root);
    if(alive){stopDrills=typeof stop==="function"?stop:null;root.dataset.drills="yes";root.querySelector(`[data-dr-tab="${drill}"]`)?.click()}
    else if(typeof stop==="function")stop();
  }).catch(()=>{});

  root.addEventListener("click",onClick);
  root.addEventListener("keydown",onKey);
  root.addEventListener("error",fallback,true);
  for(const img of root.querySelectorAll?.("img[data-fallback]")||[])if(img.complete&&!img.naturalWidth)fallback({target:img});
  // A link to a drill is a visit, not a choice of level.
  showLevel(linked||level,{keep:Boolean(linked)&&!drill});
  paintAll();
  if(session){setOpen(session);card(session)?.scrollIntoView({block:"start"})}
  return()=>{
    alive=false;
    root.removeEventListener("click",onClick);
    root.removeEventListener("keydown",onKey);
    root.removeEventListener("error",fallback,true);
    stopAnim();
    stopDrills?.();
    delete root.dataset.drills;
    document.querySelector(".dy-ov-sheet")?.remove();
    document.documentElement.classList.remove("dy-ov-printing");
  };
}
