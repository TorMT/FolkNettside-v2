// The equipment guide: a tab for each group, with the pieces listed over the words about the chosen one,
// and a diver who uses it in the scene beside. One scene is alive at a time.
import {esc} from "./dive-part.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";
import {GROUPS,ITEMS,PACKS,SOURCES} from "./utstyrsguide-data.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

export const GUIDE_IDS=ITEMS.map(item=>item.id);
export const stillOf=id=>`./assets/scenes/bruk-${id}.webp`;

const list=(items,tag="ul")=>`<${tag}>${items.map(text=>`<li>${esc(text)}</li>`).join("")}</${tag}>`;
const sourceLinks=ids=>ids.map(id=>`<a href="${SOURCES[id][1]}" target="_blank" rel="noopener noreferrer">${esc(SOURCES[id][0])}</a>`).join(", ");
const part=(name,body)=>`<dt>${name}</dt><dd>${body}</dd>`;

const itemHTML=(item,on)=>`<article class="dy-utstyrsguide-item" id="dy-g-${item.id}" data-ov="${item.id}" data-dyg-item="${item.id}" aria-labelledby="dy-g-${item.id}-title"${on?"":" hidden"}>
  <h2 class="dy-ov-title" id="dy-g-${item.id}-title">${esc(item.name)}</h2>
  <p class="dy-utstyrsguide-what">${esc(item.what)}</p>
  <dl>${part("Hvorfor",esc(item.why))}${part("Når",esc(item.when))}${part("Velg",list(item.pick))}${item.types?part("Typer",list(item.types)):""}${part("Hvor den sitter",esc(item.place))}${part("Vanlig feil",esc(item.mistake))}</dl>
  ${item.sources.length?`<p class="dy-utstyrsguide-source">Kilder: ${sourceLinks(item.sources)}</p>`:""}
</article>`;

const go=(id,name,on)=>`<li><button type="button" data-dyg-go="${id}"${on?' aria-current="true"':""}>${esc(name)}</button></li>`;
/** The part of a group beside the scene. */
export const groupHTML=group=>`<nav class="dy-utstyrsguide-toc" aria-label="Tingene i ${esc(group.name)}"><ul>${group.items.map((item,i)=>go(item.id,item.name,!i)).join("")}</ul></nav>
  ${group.items.map((item,i)=>itemHTML(item,!i)).join("")}`;
/** What holds for the whole group, under the first screen. */
export const groupMoreHTML=group=>group.intro||group.list?`<section class="dy-utstyrsguide-group">
  <h2>${esc(group.name)}</h2>
  ${(group.intro||[]).map(text=>`<p>${esc(text)}</p>`).join("")}
  ${group.list?`<h3>Hvor mange lykter</h3>${list(group.list)}<p class="dy-utstyrsguide-source">Kilder for det om lys: ${sourceLinks(group.sources)}</p>`:""}
</section>`:"";
export const packsHTML=()=>`<div class="dy-utstyrsguide-packs" id="dy-g-pakker" data-ov="pakker">
  <h2 class="dy-ov-title">Huskelister</h2>
  <p>Fire pakker i prioritert rekkefølge. Listene er vanlig praksis, så spør instruktøren før du kjøper.</p>
  <div class="dy-utstyrsguide-lists">${PACKS.map(pack=>`<div><h3>${esc(pack.name)}</h3>${list(pack.items,"ol")}<p>${esc(pack.loan)}</p></div>`).join("")}</div>
</div>`;
/** What holds for every piece. */
export const guideNoteHTML=()=>`<section class="dy-utstyrsguide-about"><link rel="stylesheet" href="./assets/dykking-utstyrsguide.css">
  <h2>Alt utstyret, ting for ting</h2>
  <p>Her står det hva hver ting er, hvorfor du har den og hva du bør se etter. Siden gir ikke opplæring. Lykt i mørket, bøye fra dybden, tørrdrakt, dobbeltsett, vrak og oksygen lærer du på kurs. Følg bruksanvisningen til ditt eget utstyr.</p>
  <p class="dy-utstyrsguide-source">Der det ikke står en kilde, er det vanlig praksis. Spør instruktøren din. P1, P2 og P3 viser omtrent når tingen blir aktuell.</p>
</section>`;
export const sceneHTML=()=>`<figure class="dy-utstyrsguide-figure" data-dyg-scene hidden>
  <div class="dy-utstyrsguide-view" data-dyg-view><img width="960" height="720" decoding="async" alt=""></div>
  <figcaption><span data-dyg-say></span><span class="dy-utstyrsguide-controls" hidden><button type="button" class="dy-button" data-dyg-pause aria-pressed="false">Pause</button><button type="button" class="dy-button" data-dyg-again>Spill igjen</button></span></figcaption>
</figure>`;

/** Runs the scene of one piece at a time. show("") frees it. */
export function mountGuide(root,{calm=false}={}){
  const figure=root.querySelector("[data-dyg-scene]"),view=figure.querySelector("[data-dyg-view]"),image=view.querySelector("img");
  const say=figure.querySelector("[data-dyg-say]"),controls=figure.querySelector(".dy-utstyrsguide-controls"),pause=controls.querySelector("[data-dyg-pause]");
  let live=null,wanted="",run=0,timer=0,broken=false;

  const stop=()=>{
    run++;clearTimeout(timer);
    live?.bruk?.dispose();live?.canvas.remove();live=null;
    view.classList.remove("is-live");say.textContent="";controls.hidden=true;
  };
  async function start(id){
    const mine=++run,canvas=document.createElement("canvas");
    canvas.tabIndex=0;canvas.setAttribute("role","img");
    canvas.setAttribute("aria-label",`${ITEMS.find(item=>item.id===id).name} i bruk. Dra eller bruk piltastene for å snu.`);
    view.append(canvas);live={canvas,bruk:null};
    try{
      const {createBruk}=await import("./bruk3d.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc");
      if(mine!==run){canvas.remove();return}
      const bruk=await createBruk(null,canvas,id,{say:text=>{say.textContent=text},lost:()=>{broken=true;stop()}});
      if(mine!==run){bruk.dispose();canvas.remove();return}
      live.bruk=bruk;view.classList.add("is-live");
      pause.textContent="Pause";pause.setAttribute("aria-pressed","false");
      // With reduced motion the picture stands still, so there is nothing to pause.
      controls.hidden=Boolean(bruk.calm||calm);
    }catch(error){
      // Without WebGL the still picture stays.
      console.warn(error);broken=true;
      if(mine===run)stop();
    }
  }
  const show=id=>{
    figure.hidden=!id;
    if(id===wanted)return;
    wanted=id;stop();
    if(!id)return;
    image.src=stillOf(id);image.alt=`3D-bilde: ${ITEMS.find(item=>item.id===id).name}`;
    // A short wait, so stepping through the list does not load every scene on the way.
    if(!broken)timer=setTimeout(()=>start(id),220);
  };
  const click=event=>{
    const button=event.target.closest("button");
    if(!button)return;
    if(button.hasAttribute("data-dyg-again"))live?.bruk?.restart();
    else if(button.hasAttribute("data-dyg-pause")&&live?.bruk){
      const paused=button.getAttribute("aria-pressed")!=="true";
      live.bruk[paused?"pause":"play"]();
      button.setAttribute("aria-pressed",String(paused));button.textContent=paused?"Start":"Pause";
    }
  };
  figure.addEventListener("click",click);
  return {show,destroy(){figure.removeEventListener("click",click);stop()}};
}
