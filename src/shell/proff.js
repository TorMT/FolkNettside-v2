// The professional view behind /proff: the same site with projects, tools, CV and contact, and without
// school work. Hidden, not protected: nothing in this view leads to courses, hand-ins, quizzes or Diverse.
// The address is <site>/?proff#/route, so ordinary "#/route" links stay inside the view.
const KEY="folk.proff";
const TOOLS=["python","fluid","periodic","coolprop","crystal","chemistry-editor","model-inspector"];
const ALLOWED=new RegExp("^/(?:$|portfolio/?$|about$|cv$|contact$|settings/privacy$|projects/[^/]+$|engineering(?:/|$)|tools$|tools/(?:"+TOOLS.join("|")+")$)");
const HOSTED_FILE=/\.(?:pdf|zip|step|stl|3mf|f3z)$/i;
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));

/** Whether this page load belongs to the professional view.
 * Build and demo pages are separate documents that link back to the plain address, so within a tab the
 * view also holds when the visitor comes from another page of this site. */
export function detectProff({location,referrer="",storage=null}={}){
  let marked=false;
  try{marked=storage?.getItem(KEY)==="1"}catch{/* Storage can be blocked. */}
  const site=new URL("./",location.href).href;
  let on=new URLSearchParams(location.search).has("proff");
  if(!on&&referrer.startsWith(site))on=marked||new URL(referrer).searchParams.has("proff");
  try{on?storage?.setItem(KEY,"1"):storage?.removeItem(KEY)}catch{/* The address still carries the view. */}
  return on;
}

export function proffAllows(path){return ALLOWED.test(String(path||"/"))}

/** Projects for the view: school hand-ins and course modules out, links to the old site out. */
export function proffProjects(projects){
  return projects.filter(project=>project.proff!==false).map(project=>({
    ...project,
    sourceUrl:"",
    demoRoute:proffAllows(project.demoRoute||"/courses")?project.demoRoute:""
  }));
}
export function proffTools(tools){return tools.filter(tool=>TOOLS.some(id=>tool.route==="/tools/"+id))}

/** Links in the CV that open the site's own repository would lead straight back to the full site. */
export function proffCV(cv){
  const clean=items=>(items||[]).map(item=>/github\.com\/TorMT\/FolkNettside/i.test(item?.url||"")?{...item,url:""}:item);
  return {...cv,projects:clean(cv.projects),updates:clean(cv.updates)};
}

const NAV=[["portfolio","Prosjekter","/portfolio","◇"],["tools","Verktøy","/tools","⌁"],["about","Om meg","/about","○"],["cv","CV","/cv","▤"],["contact","Kontakt","/contact","✉"]];
export function renderProffShell(active){
  const current=active==="courses"||active==="engineering"?"tools":active;
  const buttons=icons=>NAV.map(([id,label,route,icon])=>`<button type="button" data-go="${route}"${id===current?' class="active" aria-current="page"':""}>${icons?`<span aria-hidden="true">${icon}</span>`:""}${label}</button>`).join("");
  return `<button type="button" class="skip-to-content" data-skip-content>Hopp til innholdet</button>
  <header class="topbar proff-topbar">
    <button type="button" class="brand" id="home"><span class="brand-mark" aria-hidden="true"></span>Tor Markus Tønnessen</button>
    <span class="top-spacer"></span>
    <nav class="nav" aria-label="Hovedmeny">${buttons(false)}</nav>
    <div class="top-actions"><button type="button" class="icon-btn" data-search-open aria-label="Søk">⌕</button></div>
  </header>
  <nav class="mobile-nav" aria-label="Hovedmeny">${buttons(true)}</nav>`;
}

const WORK=[
  ["/engineering","Skipsmodell","Hydrostatikk, styrke, motstand og propulsjon på samme modell."],
  ["/engineering/cad","CAD","Åpne STEP, STL og Fusion-filer i nettleseren."],
  ["/engineering/kisssoft","Tannhjul","Les og kontroller tannhjulsberegninger."],
  ["/engineering/gerber","Kretskort","Se Gerber-filer lag for lag."],
  ["/tools/coolprop","Termodynamikk","Stoffdata og diagrammer med CoolProp."],
  ["/tools/fluid","Fluidegenskaper","Tetthet, viskositet og varmeledning ved valgt temperatur."],
  ["/tools/python","Python","Skriv og kjør Python i nettleseren."],
  ["/tools/model-inspector","Modellinspektør","Mål, tyngdepunkt og vannlinje på STL og 3MF."],
  ["/tools/crystal","Krystallstrukturer","Bygg og mål krystaller i 3D."],
  ["/tools/periodic","Periodesystem","Søk og filtrer på egenskaper."],
  ["/tools/chemistry-editor","Molekyler","Tegn strukturer og eksporter dem."]
];
export function proffToolsHTML(){
  return `<main class="section proff-tools"><h1>Verktøy</h1><p>Beregnings- og modellverktøy jeg har laget for nettleseren.</p>
    <ul>${WORK.map(([route,title,text])=>`<li><a href="#${route}"><strong>${esc(title)}</strong><span>${esc(text)}</span></a></li>`).join("")}</ul></main>`;
}
export function proffHeroHTML(){
  return `<section class="section proff-hero"><h1>Marin teknikk, fra beregning til bygg</h1><p>Prosjektene mine innen design, beregning og programvare. De pågående kommer først.</p></section>`;
}

/** Where a link may lead: "keep", "remove", or "local" for pages of this site outside the app. */
export function proffLink(href,site){
  if(!href)return "keep";
  if(href.startsWith("#"))return href.startsWith("#/")&&!proffAllows(href.slice(1))?"remove":"keep";
  let url;
  try{url=new URL(href,site)}catch{return "keep"}
  if(url.href.startsWith(new URL("./",site).href))return /\.html$/.test(url.pathname)?"local":url.hash.startsWith("#/")&&!proffAllows(url.hash.slice(1))?"remove":"keep";
  if(url.hostname==="tormt.folk.ntnu.no")return HOSTED_FILE.test(url.pathname)?"keep":"remove";
  return url.hostname==="github.com"&&/^\/TorMT\/FolkNettside/i.test(url.pathname)?"remove":"keep";
}

/** Removes what leads out of the view from a rendered page, and keeps local pages in the same tab. */
export function applyProff(root,site){
  for(const button of root.querySelectorAll("[data-go]"))if(!proffAllows(button.dataset.go))button.remove();
  for(const item of root.querySelectorAll("[data-tool-legacy],.settings-side"))item.remove();
  for(const row of root.querySelectorAll(".setting-row"))if(row.querySelector("strong")?.textContent==="Study progress")row.remove();
  for(const link of root.querySelectorAll("a[href]")){
    const verdict=proffLink(link.getAttribute("href"),site);
    if(verdict==="remove")link.remove();
    if(verdict==="local"){
      const url=new URL(link.getAttribute("href"),site);
      url.searchParams.set("proff","");link.href=url.href;link.removeAttribute("target");
    }
  }
  for(const crumbs of root.querySelectorAll(".crumbs")){
    const first=crumbs.firstChild;
    if(first?.nodeType===3)first.data=first.data.replace(/^\s*Courses \/ /,"");
  }
}
/** Pages also add content after they are drawn, so the view follows changes. Returns a stop function. */
export function watchProff(root,site){
  let queued=false;
  const observer=new MutationObserver(()=>{
    if(queued)return;
    queued=true;queueMicrotask(()=>{queued=false;applyProff(root,site);observer.takeRecords()});
  });
  applyProff(root,site);
  observer.observe(root,{childList:true,subtree:true});
  return ()=>observer.disconnect();
}
