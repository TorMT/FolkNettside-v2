import {projectScene} from "../projects/scene-config.js?v=71310071537ab16ed64798d79eac7598647afd19";
import {renderProjectSceneSection} from "../projects/project-scene.js?v=71310071537ab16ed64798d79eac7598647afd19";

function esc(value){
  return String(value??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
}

const LOCAL_DEMO_IMAGE=/^\.\/assets\/demos\/[a-z0-9][a-z0-9-]*\/img\/[a-z0-9][a-z0-9-]*\.(?:png|jpe?g|webp)$/;
const LOCAL_DEMO_FILE=/^\.\/assets\/demos\/[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*\.(?:html|zip|pdf|svg)$/;
/** Images checked in with the project. */
export function projectImageURL(value){
  return typeof value==="string"&&LOCAL_DEMO_IMAGE.test(value)?value:"";
}
/** The Build it / Try it page for a model imported from Claude (docs/CLAUDE_3D_BUILDS.md). */
const LOCAL_BUILD_PAGE=/^\.\/assets\/builds\/index\.html\?modell=[a-z0-9][a-z0-9-]*$/;
/** A checked-in demo page, build page or download in this repository (no other query, fragment or parent paths). */
export function projectLocalFileURL(value){
  return typeof value==="string"&&(LOCAL_DEMO_FILE.test(value)||LOCAL_BUILD_PAGE.test(value))?value:"";
}
/** A file or folder on the owner's NTNU area, for what is too large for the repository. */
const HOSTED_URL=/^https:\/\/tormt\.folk\.ntnu\.no(?:\/[a-z0-9_-][a-z0-9_.-]*)+\/?$/i;
export function projectHostedURL(value){
  return typeof value==="string"&&HOSTED_URL.test(value)?value:"";
}
/** The full log of a project: a checked-in page, possibly at its #logg heading. */
export function projectLogURL(value){
  return typeof value==="string"&&projectLocalFileURL(value.replace(/#logg$/,""))?value:"";
}
/** In-site route that opens a checked-in example model in the CAD workbench. */
export function projectModelRoute(value){
  return typeof value==="string"&&/^#\/engineering\/cad\/[a-z0-9][a-z0-9-]*$/.test(value)?value:"";
}
/** Only checked-in demo pages that run entirely in the browser can be embedded. */
export function projectEmbedURL(value){
  return typeof value==="string"&&/^\.\/assets\/demos\/[a-z0-9][a-z0-9-]*\/simulator\.html$/.test(value)?value:"";
}
/** Only this checked-in, public, owner-provided model can be embedded. */
export function projectModelURL(value){
  return value==="./assets/pitch-drive/planetgirdrift-3d.html"?value:"";
}
/** The workshop page for a project that has something to build (src/verksted). Empty otherwise. */
export function projectWorkshopRoute(project){
  const has=Boolean(project?.scene?.build)||[...(project?.models||[]),...(project?.links||[])].some(item=>LOCAL_BUILD_PAGE.test(item?.url||""));
  return has&&!scrappedReasons(project).length?"#/projects/verksted/"+encodeURIComponent(project.slug):"";
}
/** The large picture of a project without a 3D model: its cover, or the first of its pictures. */
export function projectPicture(project){
  if(projectScene(project))return null;
  const first=(project.gallery||[]).find(item=>projectImageURL(item?.src));
  const src=projectImageURL(project.coverImage)||projectImageURL(first?.src);
  if(!src)return null;
  const own=(project.gallery||[]).find(item=>item?.src===src);
  return {src,alt:own?.alt||project.coverAlt||project.title,caption:own?.caption||""};
}
function projectRoute(slug){
  return "#/projects/"+encodeURIComponent(String(slug||""));
}
export function projectTypeLabel(type){
  return ({
    physical:"Bygget",
    design:"Design",
    analysis:"Analyse",
    software:"Programvare"
  })[type] || type;
}

/** The project a link points to. A merged project keeps its old names in `aliases`, so earlier links still work. */
export function findProject(projects,slug){
  return projects.find(item=>item.slug===slug)||projects.find(item=>(item.aliases||[]).includes(slug));
}

/** Why a project was dropped: `scrapped` is a list of paragraphs. Empty or missing means not scrapped. */
export function scrappedReasons(project){
  return Array.isArray(project?.scrapped)?project.scrapped.filter(text=>typeof text==="string"&&text.trim()):[];
}
function renderScrapped(project){
  const reasons=scrappedReasons(project);
  return reasons.length?`<section class="project-scrapped" aria-labelledby="project-scrapped-title">
      <h2 id="project-scrapped-title"><span class="project-scrapped-label">Vraket</span> Hvorfor prosjektet er vraket</h2>
      ${reasons.map(text=>`<p>${esc(text)}</p>`).join("")}
    </section>`:"";
}

/** What speaks for and against a design. Both lists are optional. */
function renderProsCons({pros,cons}){
  const list=(title,items,kind)=>items?.length?`<div class="project-build-${kind}"><h3>${title}</h3><ul>${items.map(text=>`<li>${esc(text)}</li>`).join("")}</ul></div>`:"";
  const lists=list("Fordeler",pros,"pros")+list("Ulemper",cons,"cons");
  return lists&&`<div class="project-build-lists">${lists}</div>`;
}

/** 3D models of a project, in the groups and order they are listed. Only build pages in this repository are linked.
 * With `tabs` (project.modelTabs === true) and more than one group, the groups become tabs; `groupText` adds a short intro per group. */
export function renderModels(models,{tabs=false,groupText={},slug="project"}={}){
  const groups=new Map();
  for(const item of models||[]){
    const href=projectLocalFileURL(item?.url);
    if(!href)continue;
    const name=item.group||"3D-modeller",image=projectImageURL(item.image);
    if(!groups.has(name))groups.set(name,[]);
    groups.get(name).push(`<div class="project-build-item"><a class="project-build" href="${esc(href)}">
        ${image?`<img src="${esc(image)}" alt="${esc(item.alt||item.title)}" loading="lazy" decoding="async">`:""}
        <span class="project-build-copy"><strong>${esc(item.title)}</strong><span>${esc(item.text||"")}</span>
          ${(item.facts||[]).map(fact=>`<small>${esc(fact)}</small>`).join("")}<b>Bygg og prøv i 3D →</b></span>
      </a>${renderProsCons(item)}</div>`);
  }
  const intro=name=>typeof groupText?.[name]==="string"&&groupText[name]?`<p class="project-builds-intro">${esc(groupText[name])}</p>`:"";
  const entries=[...groups];
  if(tabs&&entries.length>1){
    const base="pt-"+String(slug).replace(/[^a-z0-9-]/gi,"");
    const tablist=entries.map(([name],i)=>`<button type="button" role="tab" class="project-tab" id="${base}-tab-${i}"
        aria-controls="${base}-panel-${i}" aria-selected="${i===0}" tabindex="${i===0?0:-1}">${esc(name)}</button>`).join("");
    const panels=entries.map(([name,items],i)=>`<div class="project-tab-panel" role="tabpanel" id="${base}-panel-${i}"
        aria-labelledby="${base}-tab-${i}" tabindex="0"${i===0?"":" hidden"}>${intro(name)}<div class="project-builds-grid">${items.join("")}</div></div>`).join("");
    return `<section class="project-builds project-builds-tabs" aria-label="3D-modeller" data-project-tabs>
      <h2>3D-modeller</h2><div class="project-tabs tabs" role="tablist" aria-label="Moduler">${tablist}</div>${panels}
    </section>`;
  }
  return entries.map(([name,items])=>`<section class="project-builds" aria-label="${esc(name)}">
      <h2>${esc(name)}</h2>${intro(name)}<div class="project-builds-grid">${items.join("")}</div>
    </section>`).join("");
}

/** Makes the model tabs of a rendered project page work: click, and arrow/Home/End keys. */
export function bindProjectTabs(root){
  for(const section of root.querySelectorAll("[data-project-tabs]")){
    const tabs=[...section.querySelectorAll('[role="tab"]')];
    const select=(tab,focus)=>{
      for(const other of tabs){
        const on=other===tab;
        other.setAttribute("aria-selected",String(on));other.tabIndex=on?0:-1;
        const panel=section.querySelector("#"+other.getAttribute("aria-controls"));
        if(panel)panel.hidden=!on;
      }
      if(focus)tab.focus();
    };
    tabs.forEach((tab,i)=>{
      tab.addEventListener("click",()=>select(tab,false));
      tab.addEventListener("keydown",event=>{
        const next={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[event.key];
        if(next===undefined)return;
        event.preventDefault();select(tabs[(next+tabs.length)%tabs.length],true);
      });
    });
  }
}

/** Badge for a current project: a status that opens with "Klar til …" replaces "Pågående". */
export function currentProjectLabel(project){
  if(project?.current!==true)return "";
  const lead=String(project.status||"").split("·")[0].trim();
  return /^klar til\s+\S/i.test(lead)?lead:"Pågående";
}

/** The first sentence of the summary: the list shows one short line. */
function shortLine(summary){
  return String(summary??"").split(/(?<=[.!?])\s+(?=[A-ZÆØÅ])/)[0];
}

/**
 * The one status of a project, used by the list and by its page: a short label and the rest of the status as text.
 * The label is the first part of the status; "Klar til …" is shortened, and a scrapped project is "Vraket".
 */
export function projectStatus(project){
  const parts=String(project?.status||"").split("·").map(part=>part.trim()).filter(Boolean);
  if(scrappedReasons(project).length)return {label:"Vraket",text:(/^vraket$/i.test(parts[0]||"")?parts.slice(1):parts).join(" · ")};
  const [lead="",...rest]=parts;
  const label=/^klar til .*prototype/i.test(lead)?"Klar til prototype":/^klar til .*demo/i.test(lead)?"Klar til demo":
    lead?lead[0].toLocaleUpperCase("nb-NO")+lead.slice(1):project?.current===true?"Pågående":"";
  return {label,text:rest.join(" · ")};
}

/** The status in plain words: the label, marked by itself, and the rest. */
export function statusHTML(project){
  const {label,text}=projectStatus(project);
  const kind=scrappedReasons(project).length?"project-scrapped-badge":project.current===true?"project-current-badge":"project-status-label";
  return [label&&`<span class="${kind}">${esc(label)}</span>`,text&&esc(text)].filter(Boolean).join(" · ");
}

export function renderProjectCard(project){
  // A project with a 3D page shows the same model on the same background in the list.
  const scene=projectScene(project),poster=scene?.poster||"";
  const image=poster||projectImageURL(project.coverImage||project.gallery?.[0]?.src);
  const alt=project.coverAlt||project.gallery?.[0]?.alt||project.title+" project image";
  return `<a class="project-row project-row-link${project.current===true?" project-row-current":""}" data-project="${esc(project.slug)}"
      href="${esc(projectRoute(project.slug))}" aria-label="Åpne prosjekt: ${esc(project.title)}">
    <div class="project-art project-art-${esc(project.type)}${poster?" project-art-scene":""}"${poster?` style="--ps-ground:${scene.background};--ps-accent:${scene.accent}"`:""}>
      ${image?`<img class="project-card-image" data-project-image="card" src="${esc(image)}" alt="${esc(alt)}"
           loading="lazy" decoding="async" referrerpolicy="no-referrer">
        <span class="project-image-fallback" data-project-image-fallback hidden role="img"
          aria-label="${esc(alt)}">Bilde utilgjengelig · åpne prosjektet for beskrivelse</span>`:
        '<div class="project-art-mark" aria-hidden="true">⌁</div>'}
      <div class="project-type-badge">${esc(projectTypeLabel(project.type))}</div>
    </div>
    <div class="project-copy">
      <h3>${esc(project.title)}</h3>
      <p>${esc(shortLine(project.summary))}</p>
    </div>
    <div class="project-meta">${[esc(project.year),statusHTML(project)].filter(Boolean).join(" · ")}</div>
  </a>`;
}

/**
 * The page of one project: the same parts in the same order for every project. `scene` is the top of the page
 * (src/projects/project-scene.js), with the heading, the status, the facts, the log, the next step and the files.
 */
export function renderProjectDetail(project,{scene=renderProjectSceneSection(project)}={}){
  const list=(items)=>`<ul>${(items||[]).map(item=>`<li>${esc(item)}</li>`).join("")}</ul>`;
  // The picture at the top of a page without a 3D model is not shown twice.
  const top=projectPicture(project)?.src;
  const gallery=(project.gallery||[]).map(item=>{
    const src=projectImageURL(item?.src);
    return src&&src!==top?`<figure class="project-gallery-item">
       <a href="${esc(src)}" target="_blank" rel="noopener noreferrer" aria-label="Åpne bildet ${esc(item.alt||project.title)}">
         <img data-project-image="gallery" src="${esc(src)}" alt="${esc(item.alt||project.title)}"
           loading="lazy" decoding="async" referrerpolicy="no-referrer">
       </a>
       <div class="project-image-fallback" data-project-image-fallback hidden role="img"
         aria-label="${esc(item.alt||project.title)}">Prosjektbildet kunne ikke lastes. Prosjektinformasjonen nedenfor er fortsatt tilgjengelig.</div>
       <figcaption>${esc(item.caption||"Project image")}</figcaption>
     </figure>`:"";
  }).filter(Boolean).join("");
  const embeds=(project.embeds||[]).map(item=>{
    const src=projectEmbedURL(item?.src);
    return src?`<section class="project-model project-embed" aria-label="${esc(item.title||"Simulator")}">
      <h2>${esc(item.title||"Simulator")}</h2>
      ${item.text?`<p>${esc(item.text)}</p>`:""}
      <iframe class="project-model-frame project-embed-frame" src="${esc(src)}" title="${esc(item.title||"Simulator")}"
        loading="lazy" sandbox="allow-scripts" referrerpolicy="no-referrer" allowfullscreen></iframe>
      <p class="project-model-note"><a href="${esc(src)}" target="_blank" rel="noopener">Åpne i full skjerm ↗</a></p>
    </section>`:"";
  }).filter(Boolean).join("");
  const modelURL=projectModelURL(project.modelURL);
  const workshop=projectWorkshopRoute(project);
  return `<main class="project-detail has-scene" id="main" tabindex="-1">
    ${scene}
    ${renderScrapped(project)}
    ${renderModels(project.models,{tabs:project.modelTabs===true,groupText:project.modelGroupText,slug:project.slug})}
    ${workshop?`<p class="project-workshop"><a class="btn" href="${esc(workshop)}">Handleliste og verktøy</a></p>`:""}
    ${gallery?`<section class="project-gallery" aria-label="Bilder fra prosjektet">
       <h2>Prosjektbilder</h2><div class="project-gallery-grid">${gallery}</div>
     </section>`:""}
    ${modelURL?`<section class="project-model" aria-label="Interaktiv pitch drive-modell">
      <h2>Full modell</h2>
      <p>Roter, zoom og velg komponenter for å inspisere motor, brems, planetgir, aksler, lagre og ringgir.</p>
      <iframe class="project-model-frame" src="${esc(modelURL)}" title="Interaktiv 3D-modell av pitch drive"
        loading="lazy" sandbox="allow-scripts" referrerpolicy="no-referrer" allowfullscreen></iframe>
      ${project.modelNote?`<p class="project-model-note">${esc(project.modelNote)}</p>`:""}
    </section>`:""}
    ${embeds}
    <section class="project-detail-grid">
      <article><h2>Problem</h2><p>${esc(project.problem||"Teknisk problem og bruksområde er dokumentert i prosjektbeskrivelsen.")}</p></article>
      <article><h2>Løsning</h2><p>${esc(project.solution||"Se prosjektbeskrivelsen for teknisk løsning.")}</p></article>
      <article><h2>Prosess</h2>${list(project.process)}</article>
      <article><h2>Resultat</h2>${list(project.results)}</article>
    </section>
    ${(project.skills||[]).length?`<div class="tags project-detail-skills">${project.skills.map(skill=>`<span class="tag">${esc(skill)}</span>`).join("")}</div>`:""}
  </main>`;
}
