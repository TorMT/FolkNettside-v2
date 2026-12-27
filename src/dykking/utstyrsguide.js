// The guide at the bottom of the equipment page: one section for each piece, with the words to the left
// and a diver who uses it to the right. Only the scene in the middle of the screen is alive; the others
// show their still picture.
import {esc} from "./dive-part.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {GROUPS,ITEMS,PACKS,SOURCES} from "./utstyrsguide-data.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";

export const GUIDE_IDS=ITEMS.map(item=>item.id);
export const stillOf=id=>`./assets/scenes/bruk-${id}.webp`;

const list=(items,tag="ul")=>`<${tag}>${items.map(text=>`<li>${esc(text)}</li>`).join("")}</${tag}>`;
const sourceLinks=ids=>ids.map(id=>`<a href="${SOURCES[id][1]}" target="_blank" rel="noopener noreferrer">${esc(SOURCES[id][0])}</a>`).join(", ");
const part=(name,body)=>`<dt>${name}</dt><dd>${body}</dd>`;

const itemHTML=item=>`<article class="dy-utstyrsguide-item" id="dy-g-${item.id}" data-dyg-item="${item.id}" aria-labelledby="dy-g-${item.id}-title">
  <div class="dy-utstyrsguide-text">
    <h4 id="dy-g-${item.id}-title" tabindex="-1">${esc(item.name)}</h4>
    <p class="dy-utstyrsguide-what">${esc(item.what)}</p>
    <dl>${part("Hvorfor",esc(item.why))}${part("Når",esc(item.when))}${part("Velg",list(item.pick))}${item.types?part("Typer",list(item.types)):""}${part("Hvor den sitter",esc(item.place))}${part("Vanlig feil",esc(item.mistake))}</dl>
    ${item.sources.length?`<p class="dy-utstyrsguide-source">Kilder: ${sourceLinks(item.sources)}</p>`:""}
  </div>
  <figure class="dy-utstyrsguide-figure">
    <div class="dy-utstyrsguide-view" data-dyg-view><img src="${stillOf(item.id)}" alt="3D-bilde: ${esc(item.name)}" width="960" height="720" loading="lazy" decoding="async"></div>
    <figcaption><span data-dyg-say></span><span class="dy-utstyrsguide-controls" hidden><button type="button" class="dy-button" data-dyg-pause aria-pressed="false">Pause</button><button type="button" class="dy-button" data-dyg-again>Spill igjen</button></span></figcaption>
  </figure>
</article>`;

const groupHTML=group=>`<section class="dy-utstyrsguide-group" aria-labelledby="dy-gg-${group.id}">
  <h3 id="dy-gg-${group.id}" tabindex="-1">${esc(group.name)}</h3>
  ${(group.intro||[]).map(text=>`<p>${esc(text)}</p>`).join("")}
  ${group.list?`<h4>Hvor mange lykter</h4>${list(group.list)}<p class="dy-utstyrsguide-source">Kilder for det om lys: ${sourceLinks(group.sources)}</p>`:""}
  ${group.items.map(itemHTML).join("")}
</section>`;

const go=(id,name)=>`<button type="button" data-dyg-go="${id}">${esc(name)}</button>`;
export function guideHTML(){
  return `<section class="dy-utstyrsguide" aria-labelledby="dy-g-title">
    <link rel="stylesheet" href="./assets/dykking-utstyrsguide.css">
    <h2 id="dy-g-title">Alt utstyret, ting for ting</h2>
    <p>Her står det hva hver ting er, hvorfor du har den og hva du bør se etter. Siden gir ikke opplæring. Lykt i mørket, bøye fra dybden, tørrdrakt, dobbeltsett, vrak og oksygen lærer du på kurs. Følg bruksanvisningen til ditt eget utstyr.</p>
    <p class="dy-utstyrsguide-note">Der det ikke står en kilde, er det vanlig praksis. Spør instruktøren din. P1, P2 og P3 viser omtrent når tingen blir aktuell.</p>
    <nav class="dy-utstyrsguide-toc" aria-label="Innhold i utstyrsguiden">
      ${GROUPS.map(group=>`<div><strong>${esc(group.name)}</strong><ul>${group.items.map(item=>`<li>${go(item.id,item.name)}</li>`).join("")}</ul></div>`).join("")}
      <div><strong>Huskelister</strong><ul><li>${go("pakker","Fire pakker i prioritert rekkefølge")}</li></ul></div>
    </nav>
    ${GROUPS.map(groupHTML).join("")}
    <section class="dy-utstyrsguide-packs" id="dy-g-pakker" aria-labelledby="dy-g-pakker-title">
      <h3 id="dy-g-pakker-title" tabindex="-1">Huskelister</h3>
      <p>I prioritert rekkefølge. Listene er vanlig praksis, så spør instruktøren før du kjøper.</p>
      <div class="dy-utstyrsguide-lists">${PACKS.map(pack=>`<div><h4>${esc(pack.name)}</h4>${list(pack.items,"ol")}<p>${esc(pack.loan)}</p></div>`).join("")}</div>
    </section>
  </section>`;
}

/** Starts the scene of the piece in the middle of the screen. Returns a function that stops everything. */
export function mountGuide(root,{del="",calm=false}={}){
  const guide=root.querySelector(".dy-utstyrsguide");
  if(!guide)return ()=>{};
  const items=[...guide.querySelectorAll("[data-dyg-item]")];
  let live=null,wanted=null,run=0,frame=0,timer=0,broken=false,alive=true;

  const stop=()=>{
    run++;
    if(!live)return;
    const {item,bruk,canvas}=live;live=null;
    bruk?.dispose();canvas.remove();
    item.classList.remove("is-live");
    item.querySelector("[data-dyg-say]").textContent="";
    item.querySelector(".dy-utstyrsguide-controls").hidden=true;
  };
  async function start(item){
    stop();
    const mine=++run,view=item.querySelector("[data-dyg-view]"),say=item.querySelector("[data-dyg-say]");
    const canvas=document.createElement("canvas");
    canvas.tabIndex=0;canvas.setAttribute("role","img");
    canvas.setAttribute("aria-label",`${item.querySelector("h4").textContent} i bruk. Dra eller bruk piltastene for å snu.`);
    view.append(canvas);live={item,canvas,bruk:null};
    try{
      const {createBruk}=await import("./bruk3d.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d");
      if(mine!==run||!alive){canvas.remove();return}
      const bruk=await createBruk(null,canvas,item.dataset.dygItem,{say:text=>{say.textContent=text},lost:()=>{broken=true;stop()}});
      if(mine!==run||!alive){bruk.dispose();canvas.remove();return}
      live.bruk=bruk;item.classList.add("is-live");
      const controls=item.querySelector(".dy-utstyrsguide-controls"),pause=controls.querySelector("[data-dyg-pause]");
      pause.textContent="Pause";pause.setAttribute("aria-pressed","false");
      // With reduced motion the picture stands still, so there is nothing to pause.
      controls.hidden=Boolean(bruk.calm||calm);
    }catch(error){
      // Without WebGL the still picture stays.
      console.warn(error);broken=true;
      if(mine===run)stop();
    }
  }
  const middle=()=>{
    frame=0;
    const line=innerHeight*.55,item=items.find(element=>{const r=element.getBoundingClientRect();return r.top<=line&&r.bottom>line})||null;
    if(item===wanted)return;
    wanted=item;clearTimeout(timer);
    // A short wait, so scrolling past does not load every scene on the way.
    timer=setTimeout(()=>{if(!wanted)stop();else if(wanted!==live?.item&&!broken)start(wanted)},220);
  };
  const queue=()=>{frame||=requestAnimationFrame(middle)};
  const jump=(id,smooth)=>{
    const target=guide.querySelector(`#dy-g-${id}`);
    if(!target)return;
    target.scrollIntoView({behavior:smooth?"smooth":"auto",block:"start"});
    target.querySelector("h3,h4")?.focus({preventScroll:true});
  };
  const click=event=>{
    const button=event.target.closest("button");
    if(!button)return;
    if(button.dataset.dygGo)jump(button.dataset.dygGo,!calm);
    else if(button.hasAttribute("data-dyg-again"))live?.bruk?.restart();
    else if(button.hasAttribute("data-dyg-pause")&&live?.bruk){
      const paused=button.getAttribute("aria-pressed")!=="true";
      live.bruk[paused?"pause":"play"]();
      button.setAttribute("aria-pressed",String(paused));button.textContent=paused?"Start":"Pause";
    }
  };
  guide.addEventListener("click",click);
  addEventListener("scroll",queue,{passive:true});addEventListener("resize",queue);
  queue();
  // A link to a piece: #/dykking/utstyr?del=smb. The page above still grows while it loads,
  // so the jump is repeated until the reader takes over.
  const linked=GUIDE_IDS.includes(del)||del==="pakker";
  const later=linked?[60,500,1300,2600].map(wait=>setTimeout(()=>jump(del,false),wait)):[];
  const settle=()=>later.forEach(clearTimeout);
  const takeover=["wheel","touchstart","pointerdown","keydown"];
  takeover.forEach(type=>addEventListener(type,settle,{passive:true}));
  return ()=>{
    alive=false;clearTimeout(timer);settle();takeover.forEach(type=>removeEventListener(type,settle));cancelAnimationFrame(frame);
    guide.removeEventListener("click",click);removeEventListener("scroll",queue);removeEventListener("resize",queue);
    stop();
  };
}
