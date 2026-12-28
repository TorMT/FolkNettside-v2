// The top of a project page: the 3D model fills the background, and overview, functions, log and files lie over it.
import {
  projectLocalFileURL,projectModelRoute,projectModelURL,projectLogURL,projectHostedURL,projectWorkshopRoute,projectPicture,statusHTML
} from "../components/project-card.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {crumbHTML} from "../shell/page-parts.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {groupProjects} from "./projects-page.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {projectScene} from "./scene-config.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";

const LOG_START=4;
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));

/** Every file and link of a project, checked and without repeats. */
export function projectFiles(project){
  const seen=new Set(),files=[];
  const add=(href,label,attributes="",primary=false)=>{if(href&&!seen.has(href)){seen.add(href);files.push({href,label,attributes,primary})}};
  const demo=typeof project.demoRoute==="string"&&/^\/(?:tools|courses|diverse)(?:\/[a-z0-9-]+)*$/.test(project.demoRoute)?project.demoRoute:"";
  if(demo)add("#"+demo,"Prøv verktøyet","",true);
  for(const item of project.links||[]){
    const local=projectLocalFileURL(item?.url)||projectHostedURL(item?.url);
    add(projectModelRoute(item?.url),item?.label||"Åpne i 3D","",item?.primary===true);
    add(local,item?.label||"Åpne",/\.(?:zip|stl|step)$/.test(local)?"download":'target="_blank" rel="noopener"',item?.primary===true);
  }
  add(projectWorkshopRoute(project),"Handleliste og verktøy");
  add(projectModelURL(project.modelURL),"Full modell",'target="_blank" rel="noopener noreferrer"');
  for(const item of project.files||[])add(projectLocalFileURL(item?.url),item?.label||"Prosjektfil",'target="_blank" rel="noopener"');
  return files;
}

function logItem(when,title,result,{next=false,hidden=false}={}){
  return `<li class="ps-log-item${next?" is-next":""}"${hidden?" data-ps-more hidden":""}><span class="ps-log-date">${esc(when)}</span><strong>${esc(title)}</strong>${result?`<span>${esc(result)}</span>`:""}</li>`;
}
function logPanel(project){
  const next=(project.next||[]).filter(Boolean),log=(project.log||[]).filter(item=>item&&item.title),hidden=Math.max(0,next.length-1)+Math.max(0,log.length-LOG_START);
  const href=projectLogURL(project.logUrl);
  if(!next.length&&!log.length)return "";
  return `<ol class="ps-log">${next.map((title,i)=>logItem("Neste steg",title,"",{next:true,hidden:i>0})).join("")}${
    log.map((item,i)=>logItem(item.date,item.title,item.result,{hidden:i>=LOG_START})).join("")}</ol>
    ${hidden?`<button type="button" class="ps-button" data-ps-log-more>Vis hele loggen</button>`:""}
    ${href?`<p><a class="ps-text-link" href="${esc(href)}" target="_blank" rel="noopener">Loggen med utregninger</a></p>`:""}`;
}

/** The top of a project page. A project with a 3D model has it as the background; one without shows its picture. */
export function renderProjectSceneSection(project,{projects=[]}={}){
  const scene=projectScene(project),picture=projectPicture(project);
  const fileList=projectFiles(project),log=logPanel(project),primary=fileList.filter(item=>item.primary);
  const facts=[["År",project.year],["Materialer",(project.materials||[]).join(", ")],["Verktøy",(project.tools||[]).join(", ")]].filter(([,value])=>value);
  const motion=scene?.motion[0];
  const controls=scene?`
      <label class="ps-apart" data-ps-3d hidden><span>Ta fra hverandre <output data-ps-apart-value>0 %</output></span><input type="range" min="0" max="100" value="0" data-ps-apart></label>${motion?`
      <button type="button" class="ps-button ps-motion" data-ps-motion aria-pressed="false" data-ps-3d hidden>${esc(motion.title)}</button>${
      motion.note?`<p class="ps-note" data-ps-3d hidden>${esc(motion.note)}</p>`:""}`:""}`:"";
  const tabs=[
    ["oversikt","Oversikt",`<dl class="ps-facts">${facts.map(([name,value])=>`<div><dt>${name}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>${controls}${
      primary.length?`<p class="ps-actions">${primary.map(item=>`<a class="btn" href="${esc(item.href)}"${item.attributes?" "+item.attributes:""}>${esc(item.label)}</a>`).join("")}</p>`:""}`],
    scene?.features.length&&["funksjoner","Funksjoner",`<ul class="ps-features">${scene.features.map((item,i)=>`<li>
        <button type="button" data-ps-feature="${esc(item.part)}" aria-expanded="${i===0}" aria-controls="ps-feature-${i}">${esc(item.title)}</button>
        <p id="ps-feature-${i}"${i===0?"":" hidden"}>${esc(item.text)}</p></li>`).join("")}</ul>`],
    log&&["logg","Logg",log],
    fileList.length&&["filer","Filer",`<ul class="ps-files">${fileList.map(item=>`<li><a href="${esc(item.href)}"${item.attributes?" "+item.attributes:""}>${esc(item.label)}</a></li>`).join("")}</ul>`]
  ].filter(Boolean);
  const others=groupProjects(projects).flatMap(group=>group.items);
  const colours=scene?` style="--ps-accent:${scene.accent};--ps-ground:${scene.background}"`:"";
  return `<section class="ps${scene?"":picture?" ps-photo":" ps-plain"}" data-project-scene="${esc(project.slug)}"${colours} aria-labelledby="ps-title">${scene?`
    <div class="ps-stage" data-ps-stage>
      <span class="ps-glow" aria-hidden="true"></span>
      ${scene.poster?`<img class="ps-poster" src="${esc(scene.poster)}" alt="" decoding="async" style="--ps-scale:${scene.view.scale};--ps-scale-mobile:${scene.view.mobileScale}">`:""}
      <canvas class="ps-canvas" data-ps-canvas aria-hidden="true"></canvas>
      <div class="ps-callouts" data-ps-callouts aria-hidden="true"></div>
      <p class="ps-status" data-ps-status role="status"></p>
    </div>`:""}
    <header class="ps-head">${crumbHTML({route:"/projects",label:"Prosjekter"})}
      <h1 id="ps-title">${esc(project.shortTitle||project.title)}</h1><p class="ps-badge">${statusHTML(project)}</p>
      <p class="ps-lead">${esc(scene?.lead||project.summary)}</p></header>${picture?`
    <figure class="ps-picture project-gallery-item">
      <a href="${esc(picture.src)}" target="_blank" rel="noopener noreferrer" aria-label="Åpne bildet ${esc(picture.alt)}"><img data-project-image="gallery" src="${esc(picture.src)}" alt="${esc(picture.alt)}" decoding="async"></a>
      <div class="project-image-fallback" data-project-image-fallback hidden role="img" aria-label="${esc(picture.alt)}">Bildet kunne ikke lastes.</div>
      ${picture.caption?`<figcaption>${esc(picture.caption)}</figcaption>`:""}
    </figure>`:""}
    <div class="ps-body">
      <div class="ps-tabs tabs" role="tablist" aria-label="Om prosjektet">${tabs.map(([id,label],i)=>`<button type="button" role="tab" id="ps-tab-${id}" aria-controls="ps-panel-${id}" aria-selected="${i===0}" tabindex="${i===0?0:-1}">${label}</button>`).join("")}</div>
      ${tabs.map(([id,,html],i)=>`<div class="ps-panel" role="tabpanel" id="ps-panel-${id}" data-ps-panel="${id}" aria-labelledby="ps-tab-${id}" tabindex="0"${i===0?"":" hidden"}>${html}</div>`).join("")}
    </div>
    ${others.length>1?`<nav class="ps-others" aria-label="Andre prosjekter"><ul>${others.map(item=>`<li><a href="#/projects/${encodeURIComponent(item.slug)}"${item.slug===project.slug?' aria-current="page"':""}>${esc(item.shortTitle||item.title)}</a></li>`).join("")}</ul></nav>`:""}
  </section>`;
}

const prefersStill=()=>document.documentElement.dataset.motion==="reduced"||matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Makes a rendered scene work. Returns a function that stops it. The page is complete without WebGL. */
export function mountProjectScene(root,project){
  const section=root.querySelector("[data-project-scene]"),config=projectScene(project);
  if(!section)return ()=>{};
  // The row of other projects starts where the reader is.
  const row=section.querySelector(".ps-others ul"),here=row?.querySelector("[aria-current]");
  if(here)row.scrollLeft+=here.getBoundingClientRect().left-row.getBoundingClientRect().left-(row.clientWidth-here.offsetWidth)/2;
  const stage=section.querySelector("[data-ps-stage]"),canvas=section.querySelector("[data-ps-canvas]"),status=section.querySelector("[data-ps-status]");
  const tabs=[...section.querySelectorAll('[role="tab"]')],features=[...section.querySelectorAll("[data-ps-feature]")];
  const slider=section.querySelector("[data-ps-apart]"),output=section.querySelector("[data-ps-apart-value]");
  const reduced=prefersStill(),body=section.querySelector(".ps-body"),play=section.querySelector("[data-ps-motion]");
  let engine=null,disposed=false,touched=false,timer=0,open="oversikt";

  const setApart=value=>{if(slider){slider.value=value;output.textContent=value+" %"}if(value)engine?.stop();engine?.explode(value/100)};
  const currentFeature=()=>features.find(button=>button.getAttribute("aria-expanded")==="true");
  function showScene(){
    if(!engine)return;
    const part=open==="funksjoner"?currentFeature()?.dataset.psFeature:"";
    engine.stop();
    const lit=part?engine.focus(part):(engine.focus(""),false);
    // A working part shows what it does; any other is shown with the model opened a little.
    const moving=lit?engine.motionFor(part):-1;
    engine.explode(open==="funksjoner"&&lit&&moving<0?.4:open==="oversikt"?Number(slider?.value||0)/100:0);
    if(moving>=0)engine.play(moving);
  }
  function select(tab,focus){
    for(const other of tabs){
      const on=other===tab;
      other.setAttribute("aria-selected",String(on));other.tabIndex=on?0:-1;
      section.querySelector("#"+other.getAttribute("aria-controls")).hidden=!on;
    }
    open=tab.id.replace("ps-tab-","");touched=true;
    if(focus)tab.focus();
    showScene();
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener("click",()=>select(tab,false));
    tab.addEventListener("keydown",event=>{
      const next={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[event.key];
      if(next===undefined)return;
      event.preventDefault();select(tabs[(next+tabs.length)%tabs.length],true);
    });
  });
  for(const button of features)button.addEventListener("click",()=>{
    const wasOpen=button.getAttribute("aria-expanded")==="true";
    for(const other of features){
      const on=other===button&&!wasOpen;
      other.setAttribute("aria-expanded",String(on));
      section.querySelector("#"+other.getAttribute("aria-controls")).hidden=!on;
    }
    showScene();
  });
  slider?.addEventListener("input",()=>{touched=true;setApart(Number(slider.value))});
  play?.addEventListener("click",()=>{
    if(!engine)return;
    touched=true;
    if(play.getAttribute("aria-pressed")==="true"){
      // With reduced motion there is nothing to pause: the second press puts the model back.
      if(reduced)engine.stop();else engine.pause();
      return;
    }
    if(slider){slider.value=0;output.textContent="0 %"}
    engine.explode(0);engine.play(0);
  });
  section.querySelector("[data-ps-log-more]")?.addEventListener("click",event=>{
    const more=[...section.querySelectorAll("[data-ps-more]")];
    for(const item of more)item.hidden=false;
    event.currentTarget.remove();
    if(more[0]){more[0].tabIndex=-1;more[0].focus({preventScroll:true})}
  });

  // A page without a model is done here.
  if(!config)return ()=>{};

  const local=event=>{const box=stage.getBoundingClientRect();return [(event.clientX-box.left)/box.width*2-1,(event.clientY-box.top)/box.height*2-1]};
  const onMove=event=>{if(event.pointerType==="mouse")engine?.look(...local(event))};
  section.addEventListener("pointermove",onMove);
  stage.addEventListener("pointerdown",event=>{if(event.button||!engine)return;touched=true;engine.grab(event.clientX,event.clientY);stage.setPointerCapture?.(event.pointerId)});
  stage.addEventListener("pointermove",event=>engine?.drag(event.clientX,event.clientY));
  for(const type of ["pointerup","pointercancel","lostpointercapture"])stage.addEventListener(type,()=>engine?.release());

  status.textContent="Laster 3D-modellen …";
  const narrow=()=>matchMedia("(max-width: 760px)").matches,others=section.querySelector(".ps-others");
  const textEdge=()=>narrow()?0:body.getBoundingClientRect().right-section.getBoundingClientRect().left+16;
  import("./scene-engine.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1").then(module=>disposed?null:module.createProjectScene(canvas,config,{reduced,assembly:true,
    free:small=>small?{left:18,right:18,top:14,bottom:14}:{left:textEdge()+24,right:Math.max(56,canvas.clientWidth*.05),top:28,bottom:(others?others.offsetHeight:0)+36},
    onMotion:(playing,index)=>play?.setAttribute("aria-pressed",String(playing&&index===0)),
    offset:narrow=>narrow?{x:0,y:0}:{x:.18,y:.03},
    // Labels stay to the right of the text on wide screens.
    textEdge})).then(created=>{
    if(!created)return;
    if(disposed){created.dispose();return}
    engine=created;canvas.sceneEngine=created;
    section.classList.add("has-3d");status.textContent="";
    for(const item of section.querySelectorAll("[data-ps-3d]"))item.hidden=false;
    const holder=section.querySelector("[data-ps-callouts]");
    holder.innerHTML=`<svg>${engine.labels.map(()=>"<polyline></polyline>").join("")}</svg>${engine.labels.map(label=>`<span>${esc(label)}</span>`).join("")}`;
    const lines=[...holder.querySelectorAll("polyline")];
    engine.setCallouts([...holder.querySelectorAll("span")].map((element,i)=>({element,line:lines[i]})));
    showScene();
    // The page starts with the model whole. A model that also looks good all the way open then shows it once,
    // unless the visitor already does something else; one that would be folded into rows stays whole.
    const show=()=>{
      if(touched||open!=="oversikt")return;
      const well=engine.opensWell();
      if(well===null)timer=setTimeout(show,400);else if(well)setApart(100);
    };
    if(!reduced){engine.prepare();timer=setTimeout(show,2400)}
  }).catch(error=>{
    if(disposed)return;
    console.warn("3D scene unavailable",error);
    section.classList.add("no-3d");
    status.textContent=config.poster?"3D-modellen kan ikke vises i denne nettleseren. Bildet viser den samme modellen.":"3D-modellen kan ikke vises i denne nettleseren.";
  });
  return ()=>{disposed=true;clearTimeout(timer);section.removeEventListener("pointermove",onMove);engine?.dispose();engine=null};
}
