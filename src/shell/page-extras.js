// Adds what belongs to many pages after they are drawn: the «Fest» button, «Videre» at the bottom,
// «Fortsett der du slapp» on Studier and its setting under Personvern. Pages need no code of their own.
import {createRecent} from "../platform/recent.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";
import {createSiteCatalogue} from "./site-catalogue.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";
import {nextPages} from "./related.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";
import {localVideoProgress} from "../video/progress-store.js?v=59d2342e0a69552a376dceca4860dbb31c028efd";

const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const PIN='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M9 4h6l-1 6 3 3H7l3-3-1-6zM12 13v7"/></svg>';

/** The saved place as a few words: page of a PDF, or time in a video. */
export function progressText(entry,saved,video=localVideoProgress){
  if(saved?.page>1)return "side "+saved.page+(saved.pages?" av "+saved.pages:"");
  if(entry.kind!=="file"||String(entry.resource.kind).toUpperCase()!=="VIDEO")return "";
  const {position,watched}=video.read(entry.resource);
  if(position>=60)return Math.floor(position/60)+" min sett";
  return watched?"sett":"";
}

export function createMemory({semesters,projects,tools},{storage}={}){
  const catalogue=createSiteCatalogue({semesters,projects,tools});
  const recent=createRecent(storage);
  const describe=(id,pinned)=>{
    const entry=catalogue.entry(id);
    if(!entry)return null;
    const detail=progressText(entry,recent.pageOf(id));
    return {...entry,pinned,detail:[entry.context,detail].filter(Boolean).join(" · ")};
  };
  const pinned=()=>recent.pins().map(id=>describe(id,true)).filter(Boolean);
  const opened=()=>recent.recent().filter(item=>!recent.isPinned(item.id)).map(item=>describe(item.id,false)).filter(Boolean);
  return {catalogue,recent,
    /** The search dialog before anything is typed. */
    groups:()=>[{name:"Festet",items:pinned()},{name:"Sist åpnet",items:opened().slice(0,6)}].filter(group=>group.items.length),
    /** Top of Studier: what is pinned, then the last files; courses fill up when there are few files. */
    studyItems(){
      const rest=opened(),files=rest.filter(item=>item.kind==="file").slice(0,4);
      const courses=rest.filter(item=>item.kind==="course"&&!files.some(file=>file.id.startsWith("f:"+item.id.slice(2)+"/")));
      return [...pinned(),...files,...courses.slice(0,Math.max(0,3-files.length))];
    }
  };
}

function resumeHTML(items){
  return `<section class="resume" aria-labelledby="resume-title">
    <div class="resume-head"><h2 id="resume-title">Fortsett der du slapp</h2><button type="button" data-resume-clear>Fjern alle</button></div>
    <ul>${items.map(item=>`<li><a href="#${esc(item.route)}"><strong>${esc(item.title)}</strong><span>${item.pinned?'<em>Festet</em> ':""}${esc(item.detail)}</span></a>
      <button type="button" data-resume-remove="${esc(item.id)}" aria-label="Fjern ${esc(item.title)} fra listen">×</button></li>`).join("")}</ul>
    <p>Lagres bare i denne nettleseren.</p>
  </section>`;
}

function drawResume(main,memory,focusIndex){
  const header=main.querySelector(".study-hub > header");
  if(!header)return;
  main.querySelector(".resume")?.remove();
  const items=memory.studyItems();
  if(!items.length)return;
  header.insertAdjacentHTML("afterend",resumeHTML(items));
  const section=main.querySelector(".resume");
  // Removing a row draws the list again; the keyboard stays where it was.
  const again=index=>{
    drawResume(main,memory,index);
    if(!main.querySelector(".resume"))main.querySelector(".semester-tabs .active")?.focus();
  };
  section.querySelector("[data-resume-clear]").addEventListener("click",()=>{memory.recent.clear();again()});
  section.querySelectorAll("[data-resume-remove]").forEach((button,index)=>button.addEventListener("click",()=>{
    memory.recent.remove(button.dataset.resumeRemove);again(index);
  }));
  const buttons=section.querySelectorAll("[data-resume-remove]");
  if(focusIndex!==undefined)buttons[Math.min(focusIndex,buttons.length-1)]?.focus();
}

function pinButton(memory,id,className){
  const button=document.createElement("button");
  button.type="button";button.className=className;button.title="Festede sider ligger først i søket";
  const draw=()=>{
    const on=memory.recent.isPinned(id);
    button.setAttribute("aria-pressed",String(on));
    button.innerHTML=PIN+"<span>"+(on?"Festet":"Fest")+"</span>";
  };
  button.addEventListener("click",()=>{memory.recent.togglePin(id);draw()});
  draw();
  return button;
}

function drawNext(app,main,path,memory,allows){
  const items=nextPages(path,memory.catalogue,{allows});
  if(!items.length)return;
  const nav=document.createElement("nav");
  nav.className="next-pages";nav.setAttribute("aria-label","Videre");
  nav.innerHTML=`<h2>Videre</h2><ul>${items.map(item=>`<li><a href="#${esc(item.route)}"><strong>${esc(item.title)}</strong><span>${esc(item.text)}</span></a></li>`).join("")}</ul>`;
  // Beside the side menu of a course, otherwise after the page, so that a tool can redraw itself.
  const column=main.matches(".course-page")&&main.querySelector(".content");
  // Project pages use the whole width, the others the common column.
  if(main.matches(".project-detail"))nav.classList.add("wide");
  if(column){nav.classList.add("in-column");column.append(nav)}else main.after(nav);
}

function drawSetting(main,memory){
  const card=main.querySelector('[data-settings-panel="privacy"] .settings-card');
  if(!card)return;
  const row=document.createElement("div");
  row.className="setting-row";
  const draw=focus=>{
    const on=memory.recent.enabled();
    const choice=(value,text)=>`<button type="button" data-remember="${value}" class="${String(on)===value?"active":""}" aria-pressed="${String(on)===value}">${text}</button>`;
    row.innerHTML=`<div><strong>Fortsett der du slapp</strong><small>Husker i denne nettleseren hva du sist åpnet. «Av» sletter listen. Sider du har festet, blir liggende.</small><small role="status"></small></div>
      <div class="setting-control"><div class="segment" role="group" aria-label="Husk sist åpnet">${choice("true","På")}${choice("false","Av")}</div><button type="button" class="btn" data-remember-clear>Slett alt</button></div>`;
    row.querySelectorAll("[data-remember]").forEach(button=>button.addEventListener("click",()=>{
      memory.recent.setEnabled(button.dataset.remember==="true");draw('[data-remember="'+button.dataset.remember+'"]');
    }));
    row.querySelector("[data-remember-clear]").addEventListener("click",()=>{
      memory.recent.clear();draw("[data-remember-clear]");
      row.querySelector('[role="status"]').textContent="Listen og de festede sidene er slettet.";
    });
    if(focus)row.querySelector(focus).focus();
  };
  draw();
  card.append(row);
}

export function mountPageExtras(app,memory,{allows=()=>true}={}){
  const route=()=>location.hash.slice(1).split("?")[0]||"/portfolio";
  function decorate(){
    const main=app.querySelector(":scope > main, :scope > div > main");
    if(!main||main.dataset.extras)return;
    const path=route();
    // A page that is still being fetched has the old address's content: wait for the next change.
    if(main.matches(".not-found")||main.querySelector("[data-not-found]"))return;
    main.dataset.extras="1";
    const id=memory.catalogue.idFor(path);
    if(id)memory.recent.visit(id);
    if(path.startsWith("/viewer/")){
      const actions=main.querySelector(".viewer-file-actions");
      if(id&&actions)actions.prepend(pinButton(memory,id,"btn pin-btn"));
      return;
    }
    if(id){
      const crumbs=main.querySelector(".crumbs, .ps-back");
      if(crumbs){
        const line=document.createElement("div");
        line.className="pin-line";
        crumbs.before(line);line.append(crumbs,pinButton(memory,id,"pin-btn"));
      }
    }
    if(main.matches(".courses-overview"))drawResume(main,memory);
    else if(main.matches(".settings"))drawSetting(main,memory);
    else drawNext(app,main,path,memory,allows);
  }
  // Pages replace the content of #app; the file viewer draws inside a holder of its own.
  const observer=new MutationObserver(changes=>{
    for(const change of changes)for(const node of change.addedNodes)
      if(node.nodeType===1&&node.matches("div:not([class])"))observer.observe(node,{childList:true});
    decorate();
  });
  observer.observe(app,{childList:true});
  // The PDF reader tells which page is shown, and jumps to the saved one when asked.
  app.addEventListener("viewer-pages",event=>{
    const id=memory.catalogue.idFor(route()),saved=id&&memory.recent.pageOf(id);
    if(saved?.page>1&&saved.page<=event.detail.pages)event.detail.goto(saved.page);
  });
  app.addEventListener("viewer-page",event=>{
    const id=memory.catalogue.idFor(route());
    if(id)memory.recent.setPage(id,event.detail.page,event.detail.pages);
  });
}
