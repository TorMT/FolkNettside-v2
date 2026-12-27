// The training sessions under #/dykking/ovelser: one open at a time, a drawing that moves while it is open,
// a local record of when each session was practised, and a print of one session on an A5 page.
import {partHTML,esc,animate} from "./dive-part.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {SESSIONS,SOURCE,SAFETY} from "./ovelser-data.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {figureFor} from "./ovelser-figures.js?v=ec32913da418ec9165942448f548648e677b90a4";
import {FIGURES,linkHTML} from "./portal-links.js?v=ec32913da418ec9165942448f548648e677b90a4";

const KEY="folknettside.dykking-ovelser";
/** The drills that other pages link straight to, and the session each one is in. */
export const DRILL_HOME={smb:"opp-ned",maske:"grunnferdigheter"};
const DATE=/^\d{4}-\d{2}-\d{2}$/;

/** The practice record. Broken or blocked storage gives an empty record, never an error. */
export function readDone(storage=globalThis.localStorage){
  try{
    const data=JSON.parse(storage.getItem(KEY)??"{}");
    if(!data||typeof data!=="object"||Array.isArray(data))return{};
    const known=new Set(SESSIONS.map(item=>item.id)),done={};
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

function sessionHTML(item,index){
  const n=index+1,id=`dy-ov-${item.id}`;
  const figure=figureFor(item.id);
  return `<li class="dy-ov" data-ov="${esc(item.id)}">
    <h2 class="dy-ov-head"><button type="button" class="dy-ov-toggle" id="${id}-button" aria-expanded="false" aria-controls="${id}-panel">
      <span class="dy-ov-no">${n}</span><span class="dy-ov-title">${esc(item.title)}</span><span class="dy-ov-depth">${esc(item.depth)}</span><img class="dy-ov-still" src="./assets/scenes/ovelse-${esc(item.id)}.webp" alt="" width="480" height="300" loading="lazy" decoding="async">
    </button></h2>
    <div class="dy-ov-panel" id="${id}-panel" role="region" aria-labelledby="${id}-button" hidden>
      <article class="dy-ov-session dy-ov-print-target">
        <div class="dy-ovelser-drill" data-dy-drill="${esc(item.id)}"></div>
        <h3 class="dy-ov-print-only">${n}. ${esc(item.title)}</h3>
        <p class="dy-ov-goal">${esc(item.goal)}</p>
        <dl class="dy-ov-facts">
          <div><dt>Må du kunne fra før</dt><dd>${esc(item.before)}</dd></div>
          <div><dt>Sted og dybde</dt><dd>${esc(item.place)}</dd></div>
        </dl>
        <figure class="dy-ov-fig" data-fig="${esc(item.id)}">
          ${figure?figure.svg:""}
          <figcaption><span>${esc(item.picture)}</span>
            <button type="button" class="dy-button dy-ov-pause" aria-pressed="false">Pause</button></figcaption>
        </figure>
        <h3>Oppvarming</h3><p>${esc(item.warmup)}</p>
        <h3>Øvelse</h3><ol class="dy-ov-steps">${item.steps.map(step=>`<li>${esc(step)}</li>`).join("")}</ol>
        <h3>Vanlige feil</h3><ul class="dy-ov-mistakes">${item.mistakes.map(m=>`<li><strong>${esc(m.feil)}</strong> ${esc(m.gjor)}</li>`).join("")}</ul>
        <h3>Spørsmål etterpå</h3><ol class="dy-ov-questions">${item.questions.map(q=>`<li>${esc(q)}</li>`).join("")}</ol>
        <p class="dy-ov-print-only dy-ov-print-foot">${esc(SAFETY)} Kilde: ${esc(SOURCE.title)}, nivå 1.</p>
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

export function pageHTML(){
  const body=`<section class="dy-ov-ladder" aria-label="Øktene">
      <ol class="dy-ov-list">${SESSIONS.map(sessionHTML).join("")}</ol>
    </section>
    <section class="dy-ov-intro">
      <p>${esc(SAFETY)}</p>
      <p>Originalen er <a href="${esc(SOURCE.url)}" rel="noopener">${esc(SOURCE.title)}</a>. Teksten her er skrevet på nytt.</p>
    </section>`;
  return partHTML({id:"ovelser",title:"Øvelser",lead:"Åtte økter fra pust til gassdeling. Ta én om gangen, alltid med makker.",body});
}

export function mount(root,{del=""}={}){
  const storage=globalThis.localStorage;
  let done=readDone(storage);
  let open=null,anim=null,paused=false;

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
  const paintAll=()=>SESSIONS.forEach(item=>paint(item.id));

  const stopAnim=()=>{anim?.stop();anim=null};
  const startAnim=id=>{
    stopAnim();
    const fig=figureOf(id),drawing=figureFor(id);
    if(!fig||!drawing)return;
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
    const id=target.closest(".dy-ov")?.dataset.ov;
    if(target.classList.contains("dy-ov-toggle")){setOpen(id);return}
    if(!id)return;
    if(target.classList.contains("dy-ov-done")){
      done={...done,[id]:today()};
      if(!writeDone(done,storage))card(id).querySelector(".dy-ov-last").textContent="Kunne ikke lagres i nettleseren. Øvelsen er bare vist her.";
      paint(id);return;
    }
    if(target.classList.contains("dy-ov-undo")){
      const next={...done};delete next[id];done=next;
      writeDone(done,storage);paint(id);return;
    }
    if(target.classList.contains("dy-ov-pause")){
      paused=!paused;anim?.setPaused(paused);
      target.setAttribute("aria-pressed",String(paused));target.textContent=paused?"Spill av":"Pause";
      return;
    }
    if(target.classList.contains("dy-ov-print")){printSession(id);return}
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

  // A link may name a session, or one of the drills inside it.
  const drill=Object.hasOwn(DRILL_HOME,del)?del:"",session=drill?DRILL_HOME[drill]:SESSIONS.some(item=>item.id===del)?del:"";

  // The animated drills come from another module. Without it, the small drawing stays in view.
  let alive=true,stopDrills=null;
  import("./driller.js?v=ec32913da418ec9165942448f548648e677b90a4").then(module=>{
    if(!alive||typeof module.mountDrills!=="function")return;
    const stop=module.mountDrills(root);
    if(alive){stopDrills=typeof stop==="function"?stop:null;root.dataset.drills="yes";root.querySelector(`[data-dr-tab="${drill}"]`)?.click()}
    else if(typeof stop==="function")stop();
  }).catch(()=>{});

  root.addEventListener("click",onClick);
  paintAll();
  if(session){setOpen(session);card(session)?.scrollIntoView({block:"start"})}
  return()=>{
    alive=false;
    root.removeEventListener("click",onClick);
    stopAnim();
    stopDrills?.();
    delete root.dataset.drills;
    document.querySelector(".dy-ov-sheet")?.remove();
    document.documentElement.classList.remove("dy-ov-printing");
  };
}
