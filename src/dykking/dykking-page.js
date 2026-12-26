// The front page of the diving section: one part per depth, with a gauge that
// follows the reader down.
import {DIVE_SECTIONS,depthAtScroll,waterAt} from "./dykking-sections.js?v=5462d28c2f9431d2e413a0ef7429e77c61d6239e";

const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const num=(value,digits)=>value.toLocaleString("nb-NO",{minimumFractionDigits:digits,maximumFractionDigits:digits});

const STEPS=[
  ["Kartet","Ute nå, og fylles på med nye steder."],
  ["Utstyret og teknikk","Bygges først, med tegninger du kan trykke på."],
  ["Øvelser og planlegging","Kommer etterpå, så teknikken er på plass."],
  ["Eksamen og gass","Kommer til slutt. Alle spørsmål skrives på nytt og kontrolleres."]
];

function sectionHTML(item){
  return `<section class="dy-part" id="dy-${esc(item.id)}" data-dy-depth="${item.depth}" aria-labelledby="dy-${esc(item.id)}-title">
    <p class="dy-mark"><span>${item.depth} m</span></p>
    <div class="dy-text">
      <h2 id="dy-${esc(item.id)}-title">${esc(item.title)}</h2>
      <p>${esc(item.lead)}</p>
      ${item.route?`<button class="dy-open" type="button" data-go="${esc(item.route)}">${esc(item.action||"Åpne")}</button>`:'<p class="dy-soon">Under arbeid</p>'}
    </div>
    <ul>${item.points.map(point=>`<li>${esc(point)}</li>`).join("")}</ul>
  </section>`;
}

export function dykkingPageHTML(){
  return `<main class="dy" id="main" tabindex="-1" lang="nb">
    <header class="dy-top"><h1>Dykking</h1>
      <p>Kart, utstyr, teknikk og øving til eksamen på ett sted. Bla nedover, så følger måleren dybden.</p></header>
    <div class="dy-water">
      <div class="dy-gauge" aria-hidden="true">
        <svg viewBox="0 0 120 120"><circle class="dy-full" cx="60" cy="60" r="52"/><circle class="dy-air" cx="60" cy="60" r="52" data-dy-air/></svg>
        <p><strong data-dy-now>0 m</strong><span data-dy-bar>1,0 bar</span><span data-dy-litre>1 liter luft blir 1,00 liter</span></p>
      </div>
      <div class="dy-parts">${DIVE_SECTIONS.map(sectionHTML).join("")}</div>
      <section class="dy-plan" aria-labelledby="dy-plan-title"><h2 id="dy-plan-title">Slik bygges siden</h2>
        <ol>${STEPS.map(([name,text])=>`<li><strong>${esc(name)}</strong><span>${esc(text)}</span></li>`).join("")}</ol>
        <p>Siden er laget for repetisjon og erstatter ikke kurs eller instruktør. Følg det du har lært, og dykk innenfor sertifikatet ditt.</p>
      </section>
    </div>
  </main>`;
}

export function mountDykkingPage(root){
  const parts=[...root.querySelectorAll("[data-dy-depth]")],find=name=>root.querySelector(`[data-dy-${name}]`);
  const air=find("air"),now=find("now"),bar=find("bar"),litre=find("litre");
  let frame=0;
  const draw=()=>{
    frame=0;
    const line=innerHeight*.45,stops=parts.map(part=>({depth:Number(part.dataset.dyDepth),top:part.getBoundingClientRect().top}));
    const depth=depthAtScroll(line,stops),{pressure,litres}=waterAt(depth);
    // The area of a ball follows its radius, its volume the cube of it.
    air.setAttribute("r",(52*Math.cbrt(litres)).toFixed(1));
    now.textContent=`${Math.round(depth)} m`;bar.textContent=`${num(pressure,1)} bar`;litre.textContent=`1 liter luft blir ${num(litres,2)} liter`;
  };
  const queue=()=>{frame||=requestAnimationFrame(draw)};
  addEventListener("scroll",queue,{passive:true});addEventListener("resize",queue);draw();
  return ()=>{removeEventListener("scroll",queue);removeEventListener("resize",queue);cancelAnimationFrame(frame)};
}

/** Loads one page under /dykking with its style. */
export async function loadDivePart(part){
  const page=await import(`./${part}.js`),href=`./assets/dykking-${part}.css`;
  if(!document.querySelector(`link[href="${href}"]`)){
    const link=Object.assign(document.createElement("link"),{rel:"stylesheet",href});
    await new Promise(done=>{link.onload=link.onerror=done;document.head.append(link)});
  }
  return page;
}
