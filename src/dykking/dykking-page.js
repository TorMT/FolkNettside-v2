// The front page of the diving section: one part per depth, with a gauge that
// follows the reader down.
import {createDiverScene} from "./hub-scene.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {railHTML} from "./dive-part.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {progressOf,resume,noteVisit,trainingOf} from "./portal-progress.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";
import {DIVE_SECTIONS,depthAtScroll,waterAt} from "./dykking-sections.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";

const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const num=(value,digits)=>value.toLocaleString("nb-NO",{minimumFractionDigits:digits,maximumFractionDigits:digits});


/** The next session on the reader's level, once they have begun. */
function onwardHTML(){
  const {level,next,after,started}=trainingOf();
  if(!started||(!next&&!after))return "";
  const to=next?next.id:after.id,text=next?`Neste økt på ${level.name}: ${next.title}`:`Alle øktene på ${level.name} er øvd på. Se ${after.name}`;
  return `<p class="dy-onward"><a class="dy-link" href="#/dykking/ovelser?del=${esc(to)}">${esc(text)}</a></p>`;
}

function sectionHTML(item,progress){
  return `<section class="dy-part" id="dy-${esc(item.id)}" data-dy-depth="${item.depth}" aria-labelledby="dy-${esc(item.id)}-title">
    <p class="dy-mark"><span>${item.depth} m</span></p>
    <div class="dy-text">
      <h2 id="dy-${esc(item.id)}-title">${esc(item.title)}</h2>
      <p>${esc(item.lead)}</p>
      ${item.route?`<button class="dy-open" type="button" data-go="${esc(item.route)}">${esc(item.action||"Åpne")}</button>`:'<p class="dy-soon">Under arbeid</p>'}
      ${progress[item.id]?.text?`<p class="dy-progress">${esc(progress[item.id].text)}</p>`:""}
      ${item.part==="ovelser"?onwardHTML():""}
    </div>
    <ul>${item.points.map(point=>`<li>${esc(point)}</li>`).join("")}</ul>
  </section>`;
}

export function dykkingPageHTML(){
  const progress=progressOf(),on=resume();
  return `<main class="dy dy-hub" id="main" tabindex="-1" lang="nb">
    ${railHTML()}
    <header class="dy-top"><h1>Dykking</h1>
      <p>Kart, utstyr, teknikk og øving til eksamen på ett sted. Bla nedover, så følger dykkeren og måleren dybden.</p>
      <a class="dy-first-aid" href="#/dykking/forstehjelp">Førstehjelp ved ulykke</a>
      ${on?`<a class="dy-resume" href="${esc(on.href)}">Fortsett der du slapp <span>${esc(on.text)}</span></a>`:""}</header>
    <div class="dy-scene" data-dy-scene aria-hidden="true"><img src="./assets/scenes/dykking-dykker.webp" alt="" decoding="async"><canvas data-dy-diver></canvas><canvas data-dy-breath></canvas></div>
    <div class="dy-water">
      <div class="dy-gauge" aria-hidden="true">
        <svg viewBox="0 0 120 120"><circle class="dy-full" cx="60" cy="60" r="52"/><circle class="dy-air" cx="60" cy="60" r="52" data-dy-air/></svg>
        <p><strong data-dy-now>0 m</strong><span data-dy-bar>1,0 bar</span><span data-dy-litre>1 liter luft blir 1,00 liter</span></p>
      </div>
      <div class="dy-parts">${DIVE_SECTIONS.map(item=>sectionHTML(item,progress)).join("")}</div>
      <p class="dy-plan">Siden er laget for repetisjon og erstatter ikke kurs eller instruktør. Følg det du har lært, og dykk innenfor sertifikatet ditt.</p>
    </div>
  </main>`;
}

export function mountDykkingPage(root){
  const parts=[...root.querySelectorAll("[data-dy-depth]")],find=name=>root.querySelector(`[data-dy-${name}]`);
  const air=find("air"),now=find("now"),bar=find("bar"),litre=find("litre");
  const diver=createDiverScene(find("scene"));
  let frame=0;
  const draw=()=>{
    frame=0;
    const line=innerHeight*.45,stops=parts.map(part=>({depth:Number(part.dataset.dyDepth),top:part.getBoundingClientRect().top}));
    const depth=depthAtScroll(line,stops),{pressure,litres}=waterAt(depth);
    // The area of a ball follows its radius, its volume the cube of it.
    air.setAttribute("r",(52*Math.cbrt(litres)).toFixed(1));
    diver.show(DIVE_SECTIONS[parts.findLastIndex(part=>part.getBoundingClientRect().top<line+60)]);
    now.textContent=`${Math.round(depth)} m`;bar.textContent=`${num(pressure,1)} bar`;litre.textContent=`1 liter luft blir ${num(litres,2)} liter`;
  };
  const queue=()=>{frame||=requestAnimationFrame(draw)};
  addEventListener("scroll",queue,{passive:true});addEventListener("resize",queue);draw();
  return ()=>{removeEventListener("scroll",queue);removeEventListener("resize",queue);cancelAnimationFrame(frame);diver.stop()};
}

/** Swipes the rail so the reader's own part is in the middle. */
export function centreRail(root){
  const list=root.querySelector(".dy-rail ol"),here=list?.querySelector(".is-here");
  if(here)list.scrollLeft+=here.getBoundingClientRect().left-list.getBoundingClientRect().left-(list.clientWidth-here.offsetWidth)/2;
}

/** The piece named in a link, #/dykking/utstyr?del=vest, or "". */
export const pieceOf=hash=>new URLSearchParams(String(hash).split("?")[1]||"").get("del")?.match(/^[a-z][a-z0-9-]*$/)?.[0]||"";

/** Loads one page under /dykking with its style. */
export async function loadDivePart(part){
  const page=await import(`./${part}.js`),href=`./assets/dykking-${part}.css`;
  if(!document.querySelector(`link[href="${href}"]`)){
    const link=Object.assign(document.createElement("link"),{rel:"stylesheet",href});
    await new Promise(done=>{link.onload=link.onerror=done;document.head.append(link)});
  }
  return {pageHTML:page.pageHTML,mount(root){
    const del=pieceOf(location.hash);
    // A new page starts at the top; the old one may have been read to the bottom.
    scrollTo(0,0);
    const done=page.mount(root,{del});
    const piece=del?root.querySelector(`#dy-${part}-${del}, #dy-t-${del}`):null;
    noteVisit(part,del,(piece&&(piece.matches("h2")?piece:piece.querySelector("h2"))?.textContent.trim())||root.querySelector(`[data-ov="${del}"] .dy-ov-title`)?.textContent||root.querySelector(`[data-tab="${del}"]`)?.textContent||{smb:"Bøye og spole",maske:"Tømme masken",p1:"P1 Grunnlag",p2:"P2 30 meter",p3:"P3 Lede dykk"}[del]||"");
    centreRail(root);
    piece?.scrollIntoView({block:"start"});
    return done;
  }};
}
