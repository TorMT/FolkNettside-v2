// The parts of Engineering that every view shares: the start page, the bar with model and views, and the
// list of parts on the Modell view.
import {analysisCapability} from "./capabilities.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";
import {crumbHTML} from "../shell/page-parts.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1";

const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));

export const ENGINEERING_VIEWS=[
  {mode:"Model",label:"Modell"},{mode:"Hydro",label:"Hydrostatikk"},{mode:"Structure",label:"Styrke"},
  {mode:"Resistance",label:"Motstand"},{mode:"Propulsion",label:"Propulsjon"}
];
const VESSELS={
  munin:{text:"Katamaranen fra Njord, med 130 deler og fire thrustere.",image:"munin"},
  "gunnerus-open-data":{text:"Forskningsfartøyet til NTNU, fra åpne data.",image:"gunnerus"},
  dpv:{text:"Undervannsscooteren fra DPV-prosjektet: oppdrift og trim.",src:"./assets/scenes/dpv.webp"},
  fixture:{text:"En enkel lekter der alle beregningene er klare til å prøves.",image:"lekter"}
};
const NAMES={fixture:"Eksempellekter","gunnerus-open-data":"Gunnerus",munin:"Munin"},ORDER=["munin","gunnerus-open-data","dpv","fixture"];
export const modelLabel=model=>NAMES[model.id]||String(model.label||model.name);
export const enabledViews=model=>ENGINEERING_VIEWS.filter(({mode})=>analysisCapability(model,mode.toLowerCase()).enabled);

/** Start page: choose a vessel or open a file, then a calculation. */
export function engineeringStartHTML(models){
  const rank=model=>{const at=ORDER.indexOf(model.id);return at<0?-1:at};
  const cards=[...models].sort((a,b)=>rank(a)-rank(b)).map(model=>{
    const vessel=VESSELS[model.id]||{text:"Filen du åpnet. Den blir i nettleseren din."};
    const views=enabledViews(model);
    return `<li class="vessel${vessel.image||vessel.src?"":" vessel-file"}">
      <button type="button" class="vessel-open" data-engineering-open="${esc(model.id)}" data-view="model">
        ${vessel.image||vessel.src?`<img src="${vessel.src||`./assets/engineering/${vessel.image}.webp`}" alt="" width="960" height="600" decoding="async">`:""}
        <strong>${esc(modelLabel(model))}</strong></button>
      <p>${esc(vessel.text)}</p>
      <div class="vessel-views">${views.map(({mode,label})=>`<button type="button" data-engineering-open="${esc(model.id)}" data-view="${mode.toLowerCase()}">${label}</button>`).join("")}</div>
    </li>`;
  }).join("");
  const link=(route,title,text)=>`<li><a href="#${route}"><strong>${title}</strong><span>${text}</span></a></li>`;
  return `<main class="hub engineering-start" id="main" tabindex="-1">
    <header>${crumbHTML({route:"/tools",label:"Verktøy"})}<h1>Engineering</h1><p>Velg et fartøy, eller åpne en modell du har selv.</p></header>
    <ul class="vessels" aria-label="Fartøy">${cards}</ul>
    <div class="hub-groups">
      <section aria-label="Ditt eget skrog"><h2>Ditt eget skrog</h2>
        <p>Åpne et skrog som STL, 3MF eller STEP, så regner siden ut oppdrift og stabilitet. Er flaten ikke lukket, kan du tette den her. Filen blir i nettleseren din.</p>
        <button type="button" class="btn primary" id="engineering-import-hull">Åpne skrogfil</button>
        <input type="file" id="engineering-hull-file" accept=".stl,.3mf,.step,.stp" aria-label="Skrogfil, STL, 3MF eller STEP" hidden>
        <p id="engineering-import-status" role="alert"></p></section>
      <section aria-label="Se på filer"><h2>Se på filer</h2><ul>
        ${link("/engineering/cad","CAD","STEP, STL og Fusion-filer, med deler og masse.")}
        ${link("/engineering/gerber","Kretskort","Gerber-filer lag for lag.")}
        ${link("/engineering/kisssoft","Tannhjul","KISSsoft-filer som roterende gir i 3D.")}</ul></section>
    </div>
  </main>`;
}

/** Top of a view: back to the start page, which model, which calculation. */
export function engineeringBarHTML({models,modelId,mode,extra="",exportEnabled=null}){
  return `<div class="workspace-bar">
    <a class="workspace-back" href="#/engineering"><span>Engineering</span></a>
    <div class="engineering-model-control">
      <label class="engineering-model-select"><span>Fartøy</span><select id="engineering-model-select">${models.map(item=>
        `<option value="${esc(item.id)}" ${item.id===modelId?"selected":""}>${esc(modelLabel(item))}</option>`).join("")}</select></label>${extra}
    </div>
    <nav class="mode-tabs tabs" aria-label="Beregning">${ENGINEERING_VIEWS.map(view=>
      `<button type="button" data-engineering-mode="${view.mode}" class="${view.mode===mode?"active":""}"${view.mode===mode?' aria-current="page"':""}>${view.label}</button>`).join("")}</nav>
    ${exportEnabled===null?"":`<button type="button" class="engineering-export-case" id="engineering-export-case" ${exportEnabled?"":"disabled"}>Last ned<span> beregningen</span></button>`}
  </div>`;
}

const metres=value=>value>=100?value.toFixed(0):value>=1?value.toFixed(2):value.toFixed(3);
/** Every part with its size and whether the surface is closed. Real values, largest first. */
export function partsTableHTML(diagnostics,{limit=200}={}){
  const parts=[...diagnostics.components].sort((a,b)=>Math.hypot(...b.bounds.size)-Math.hypot(...a.bounds.size));
  const no=value=>metres(value).replace(".",",");
  return `<div class="parts-table"><table><thead><tr><th scope="col">Del</th><th scope="col">Lengde</th><th scope="col">Bredde</th><th scope="col">Høyde</th><th scope="col">Flate</th></tr></thead><tbody>${
    parts.slice(0,limit).map(part=>`<tr><th scope="row"><button type="button" data-part-select="${esc(part.componentId)}">${esc(part.name||"Uten navn")}</button></th>${
      part.bounds.size.map(value=>`<td>${no(value)} m</td>`).join("")}<td>${part.watertight?"Lukket":"Åpen"}</td></tr>`).join("")
  }</tbody></table>${parts.length>limit?`<p>Viser de ${limit} største av ${parts.length} deler.</p>`:""}</div>`;
}

const ROLES={assembly:"Sammenstilling",component:"Del",hull:"Skrog",hydro:"Hydrostatikk",azimuth:"Azimuth",tunnel:"Tunnelthruster",thruster:"Thruster",deck:"Dekk",structure:"Struktur",battery:"Batteri",sensor:"Sensor",electronics:"Elektronikk",propulsion:"Fremdrift",equipment:"Utstyr",fastener:"Feste",superstructure:"Overbygg",vessel:"Fartøy",electrical:"Elektrisk",sensors:"Sensorer",unknown:"Ukjent",enclosure:"Boks",frame:"Ramme",power:"Strøm"};
export const roleLabel=role=>ROLES[String(role||"").toLowerCase()]||String(role||"—");
