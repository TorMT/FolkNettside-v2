// The front page of the diving section: the 3D diver over the whole first screen, an index of the
// pages, and a small gauge for pressure and air volume.
import {createDiverScene} from "./hub-scene.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {PART_NOTE} from "./dive-part.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {progressOf,resume,noteVisit,trainingOf} from "./portal-progress.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";
import {DIVE_GROUPS,sectionOf,waterAt} from "./dykking-sections.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const num=(value,digits)=>value.toLocaleString("nb-NO",{minimumFractionDigits:digits,maximumFractionDigits:digits});

/** The next session on the reader's level, once they have begun. */
function onwardHTML(){
  const {level,next,after,started}=trainingOf();
  if(!started||(!next&&!after))return "";
  const to=next?next.id:after.id,text=next?`Neste økt på ${level.name}: ${next.title}`:`Alle øktene på ${level.name} er øvd på. Se ${after.name}`;
  return `<a class="dy-onward" href="#/dykking/ovelser?del=${esc(to)}">${esc(text)}</a>`;
}

function indexHTML(progress){
  return DIVE_GROUPS.map(([group,name,ids])=>`<section aria-labelledby="dy-group-${group}"><h2 id="dy-group-${group}">${name}</h2><ul>${ids.map(sectionOf).map(item=>`<li style="--dy-tone:${item.accent}">
      <a href="#${item.route}" data-dy-look="${item.id}"><strong>${esc(item.short==="Kart"?item.title:item.short)}</strong><span>${esc(item.line)}</span>${progress[item.id]?.text&&item.id!=="forstehjelp"?`<small>${esc(progress[item.id].text)}</small>`:""}</a>${item.id==="ovelser"?onwardHTML():""}</li>`).join("")}</ul></section>`).join("");
}

export function dykkingPageHTML(){
  const progress=progressOf(),on=resume();
  return `<main class="dy dy-hub" id="main" tabindex="-1" lang="nb">
    <div class="dy-first">
      <div class="dy-scene" data-dy-scene aria-hidden="true"><img src="./assets/scenes/dykking-dykker.webp" alt="" decoding="async"><canvas data-dy-diver></canvas><canvas data-dy-breath></canvas></div>
      <header class="dy-top"><h1>Dykking</h1>
        <p>Teori, utstyr og øving for sportsdykkere, samlet på ett sted.</p>
        <div class="dy-top-ways"><a class="dy-first-aid" href="#/dykking/forstehjelp">Førstehjelp, ring 113</a>
        ${on?`<a class="dy-resume" href="${esc(on.href)}">Fortsett der du slapp <span>${esc(on.text)}</span></a>`:""}</div></header>
      <nav class="dy-index" aria-label="Sidene i Dykking">${indexHTML(progress)}</nav>
    </div>
    <section class="dy-depth" aria-labelledby="dy-depth-title">
      <div><h2 id="dy-depth-title">Trykk og luft</h2>
        <p>Trykket øker med én bar for hver tiende meter. En ballong med én liter luft fra overflaten blir mindre jo dypere du tar den.</p>
        <label class="dy-control"><span>Dybde <output data-dy-now>10 m</output></span><input type="range" min="0" max="40" step="1" value="10" data-dy-depth></label></div>
      <div class="dy-gauge">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="dy-full" cx="60" cy="60" r="52"/><circle class="dy-air" cx="60" cy="60" r="${(52*Math.cbrt(.5)).toFixed(1)}" data-dy-air/></svg>
        <dl aria-live="polite"><div><dt>Trykk</dt><dd data-dy-bar>2,0 bar</dd></div><div><dt>1 liter luft blir</dt><dd data-dy-litre>0,50 liter</dd></div></dl>
      </div>
    </section>
    <p class="dy-plan">${PART_NOTE}</p>
  </main>`;
}

export function mountDykkingPage(root){
  const find=name=>root.querySelector(`[data-dy-${name}]`),slider=find("depth"),index=root.querySelector(".dy-index");
  const air=find("air"),now=find("now"),bar=find("bar"),litre=find("litre");
  const diver=createDiverScene(find("scene"));
  const draw=()=>{
    const depth=Number(slider.value),{pressure,litres}=waterAt(depth);
    // The area of a ball follows its radius, its volume the cube of it.
    air.setAttribute("r",(52*Math.cbrt(litres)).toFixed(1));
    now.textContent=`${depth} m`;bar.textContent=`${num(pressure,1)} bar`;litre.textContent=`${num(litres,2)} liter`;
  };
  slider.addEventListener("input",draw);draw();
  // Pointing at a link, or tabbing to it, turns the diver towards what the page is about.
  const look=event=>{const link=event.target.closest?.("[data-dy-look]");if(link)diver.show(sectionOf(link.dataset.dyLook))};
  const rest=event=>{if(!index.contains(event.relatedTarget))diver.show(null)};
  index.addEventListener("pointerover",look);index.addEventListener("focusin",look);
  index.addEventListener("pointerleave",rest);index.addEventListener("focusout",rest);
  return ()=>diver.stop();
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
    noteVisit(part,del,(piece&&(piece.matches("h2")?piece:piece.querySelector("h2"))?.textContent.trim())||root.querySelector(`[data-ov="${del}"] .dy-ov-title`)?.textContent||root.querySelector(`[data-tab="${del}"],[data-dy-tab="${del}"]`)?.textContent||{smb:"Bøye og spole",maske:"Tømme masken",p1:"P1 Grunnlag",p2:"P2 30 meter",p3:"P3 Lede dykk"}[del]||"");
    centreRail(root);
    piece?.scrollIntoView({block:"start"});
    return done;
  }};
}
