import {pageHead} from "../shell/page-parts.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";
import {PROPERTY_DEFINITIONS,categories,enrichElement,filterElements,formattedProperty,propertyValue,stateAtTemperature,uniqueValues} from "./periodic-table-core.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";

let fixturePromise;
export function loadPeriodicFixture(path="./data/periodic-table.json"){
  if(!fixturePromise){
    fixturePromise=fetch(path).then(async response=>{
      if(!response.ok)throw new Error(`HTTP ${response.status} ved lasting av ${path}`);
      const payload=await response.json();
      const list=Array.isArray(payload)?payload:(payload.elements||[]);
      return list.map(enrichElement);
    });
  }
  return fixturePromise;
}

function esc(value){
  return String(value??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
}

const PROPERTY_NAMES={
  atomic_mass:"Atommasse",density:"Tetthet",melt:"Smeltepunkt",boil:"Kokepunkt",
  electronegativity_pauling:"Elektronegativitet",atomic_radius:"Atomradius",
  first_ionization:"1. ioniseringsenergi",electron_affinity:"Elektronaffinitet"
};
// Category key, label and colour class. The "unknown, ..." categories share one.
const CATEGORY_NAMES={
  "alkali metal":["Alkalimetall","alkali"],"alkaline earth metal":["Jordalkalimetall","earth"],
  "transition metal":["Innskuddsmetall","transition"],"post-transition metal":["Annet metall","post"],
  metalloid:["Halvmetall","metalloid"],"diatomic nonmetal":["Toatomig ikke-metall","diatomic"],
  "polyatomic nonmetal":["Fleratomig ikke-metall","poly"],"noble gas":["Edelgass","noble"],
  lanthanide:["Lantanoide","lanthanide"],actinide:["Aktinoide","actinide"]
};
const UNKNOWN_CATEGORIES={
  "unknown, but predicted to be an alkali metal":"Ukjent, ventet alkalimetall",
  "unknown, predicted to be noble gas":"Ukjent, ventet edelgass",
  "unknown, probably metalloid":"Ukjent, trolig halvmetall",
  "unknown, probably post-transition metal":"Ukjent, trolig annet metall",
  "unknown, probably transition metal":"Ukjent, trolig innskuddsmetall"
};
const MATERIAL_NAMES={metal:"Metall",nonmetal:"Ikke-metall",metalloid:"Halvmetall"};
const PHASE_NAMES={solid:"Fast stoff",liquid:"Væske",gas:"Gass",unknown:"Ukjent"};
const CRYSTAL_NAMES={
  bcc:"BCC (romsentrert kubisk)",fcc:"FCC (flatesentrert kubisk)",hcp:"HCP (tettpakket heksagonal)",
  cubic:"Kubisk",hexagonal:"Heksagonal",rhombohedral:"Romboedrisk",orthorhombic:"Ortorombisk",
  tetragonal:"Tetragonal",monoclinic:"Monoklin",molecular:"Molekylær",unknown:"Ukjent"
};
// Soft hyphens so long names break cleanly inside a narrow cell.
const BREAKS={Beryllium:"Beryl|lium",Germanium:"Germa|nium",Magnesium:"Magne|sium",Aluminium:"Alumi|nium",Strontium:"Stron|tium",Zirkonium:"Zirko|nium",Technetium:"Techne|tium",Ruthenium:"Ruthe|nium",Palladium:"Palla|dium",Molybden:"Molyb|den",Kvikksølv:"Kvikk|sølv",Praseodym:"Praseo|dym",Promethium:"Prome|thium",Gadolinium:"Gadoli|nium",Dysprosium:"Dyspro|sium",Ytterbium:"Ytter|bium",Lutetium:"Lute|tium",Protactinium:"Prot|actinium",Neptunium:"Nep|tunium",Plutonium:"Pluto|nium",Americium:"Ameri|cium",Berkelium:"Berke|lium",Californium:"Califor|nium",Einsteinium:"Einstei|nium",Mendelevium:"Mende|levium",Lawrencium:"Lawren|cium",Rutherfordium:"Ruther|fordium",Seaborgium:"Sea|borgium",Meitnerium:"Meit|nerium",Darmstadtium:"Darm|stadtium",Røntgenium:"Rønt|genium",Copernicium:"Coper|nicium",Flerovium:"Flero|vium",Moscovium:"Mosco|vium",Livermorium:"Liver|morium",Oganesson:"Oga|nesson",Ununennium:"Unun|ennium",Lantanoide:"Lanta|noide",Samarium:"Sama|rium",Europium:"Euro|pium",Actinium:"Acti|nium",Francium:"Fran|cium",Scandium:"Scan|dium",Vanadium:"Vana|dium",Rubidium:"Rubi|dium",Polonium:"Polo|nium",Thallium:"Thal|lium",Nihonium:"Niho|nium",Hydrogen:"Hydro|gen",Nitrogen:"Nitro|gen"};

const decimal=text=>String(text).replace(".",",");
const nameOf=element=>element.name_no||element.name;
const categoryName=value=>CATEGORY_NAMES[value]?.[0]||UNKNOWN_CATEGORIES[value]||"Ukjent";
const categoryClass=value=>CATEGORY_NAMES[value]?.[1]||"unknown";

function detailHTML(element,temperature){
  const value=key=>esc(decimal(formattedProperty(element,key)));
  const phase=stateAtTemperature(element,temperature);
  return `<aside class="periodic-detail" tabindex="-1" aria-label="${esc(nameOf(element))}">
    <header>
      <div class="periodic-detail-symbol"><span>${element.number}</span>${esc(element.symbol)}</div>
      <div><h2>${esc(nameOf(element))}</h2><p>${esc(categoryName(element.category))} · ${PHASE_NAMES[phase]} ved ${temperature} K</p></div>
      <button class="btn" id="periodic-clear-selection">Lukk</button>
    </header>
    <dl>
      ${Object.keys(PROPERTY_NAMES).map(key=>`<div><dt>${PROPERTY_NAMES[key]}</dt><dd>${value(key)}</dd></div>`).join("")}
      <div><dt>Krystallstruktur</dt><dd>${esc(CRYSTAL_NAMES[element.crystal_structure]||element.crystal_structure)}</dd></div>
      <div class="wide"><dt>Elektronkonfigurasjon</dt><dd>${esc(element.electron_configuration||"—")}</dd></div>
    </dl>
    ${element.summary?`<details class="periodic-summary"><summary>Om grunnstoffet</summary><p>${esc(element.summary)}</p><p class="muted">Oversatt fra engelsk Wikipedia (CC BY-SA).</p></details>`:""}
    ${element.source?`<a class="periodic-source" href="${esc(element.source)}" target="_blank" rel="noopener">Les på engelsk Wikipedia ↗</a>`:""}
  </aside>`;
}

export function periodicTableHTML(elements,state={}){
  const search=state.search||"";
  const phase=state.phase||"all";
  const category=state.category||"all";
  const material=state.material||"all";
  const period=state.period||"all";
  const group=state.group||"all";
  const crystal=state.crystal||"all";
  const property=state.property||"atomic_mass";
  const quick=state.quick||"";
  const temperature=Number(state.temperature)||298;
  const selectedNumber=Number(state.selected)||null;
  const filtered=filterElements(elements,{search,phase,category,material,period,group,crystal,quick});
  const visible=new Set(filtered.map(item=>item.number));
  const selected=elements.find(item=>item.number===selectedNumber)||null;
  const definition=PROPERTY_DEFINITIONS[property]||PROPERTY_DEFINITIONS.atomic_mass;
  const unit=definition.unit==="Pauling"?"Paulings skala":definition.unit;

  const cells=elements.map(element=>{
    const phaseAtTemp=stateAtTemperature(element,temperature);
    const shown=formattedProperty(element,property);
    const number=shown==="—"?shown:decimal(shown.split(" ")[0]);
    const name=nameOf(element);
    const label=`${element.number} ${name} (${element.symbol}), ${PROPERTY_NAMES[property].toLowerCase()} ${decimal(shown)}, ${PHASE_NAMES[phaseAtTemp].toLowerCase()}`;
    return `<button class="periodic-element cat-${categoryClass(element.category)} phase-${phaseAtTemp} ${visible.has(element.number)?"":"filtered"} ${selected?.number===element.number?"selected":""}" data-element="${element.number}" title="${esc(label)}" aria-label="${esc(label)}" aria-pressed="${selected?.number===element.number}" style="grid-column:${element.xpos||element.group};grid-row:${element.ypos||element.period}">
      <span class="periodic-number">${element.number}</span>
      <strong>${esc(element.symbol)}</strong>
      <small>${esc((BREAKS[name]||name).replace("|","\u00ad"))}</small>
      <span class="periodic-property">${esc(number)}</span>
    </button>`;
  }).join("");

  const select=(id,label,current,options,all=true)=>`<label class="field"><span>${label}</span><select id="${id}">${all?'<option value="all">Alle</option>':""}${options.map(([value,text])=>`<option value="${esc(value)}" ${String(value)===String(current)?"selected":""}>${esc(text)}</option>`).join("")}</select></label>`;
  const numbers=key=>uniqueValues(elements,key,{numeric:true}).map(value=>[value,value]);
  const active=[category,material,period,group,phase,crystal].filter(value=>value!=="all").length+(quick?1:0);
  const legend=Object.values(CATEGORY_NAMES).concat([["Ukjent","unknown"]]).map(([text,key])=>`<li class="cat-${key}">${text}</li>`).join("");

  return `<main class="section tool-page periodic-page" id="main" tabindex="-1">
    ${pageHead({crumb:{route:"/tools",label:"Verktøy"},title:"Periodesystem",lead:"Søk og filtrer grunnstoffene, og trykk på et for å se alle verdiene."})}
    <section class="periodic-controls" aria-label="Søk og visning">
      <label class="field periodic-search"><span>Søk</span><input id="periodic-search" type="search" value="${esc(search)}" placeholder="Navn, symbol eller nummer"></label>
      ${select("periodic-property","Vis i rutene",property,Object.keys(PROPERTY_DEFINITIONS).map(key=>[key,PROPERTY_NAMES[key]]),false)}
      <label class="field periodic-temperature"><span>Temperatur (K)</span><input id="periodic-temperature" type="number" min="1" step="1" value="${temperature}"></label>
    </section>
    <details class="periodic-filters" ${state.filtersOpen?"open":""}>
      <summary>Filtre${active?` (${active} på)`:""}</summary>
      <div class="periodic-quickbar" aria-label="Hurtigfiltre">
        ${[["metal","Metaller"],["nonmetal","Ikke-metaller"],["stp-gas","Gasser"],["bcc","BCC"],["fcc","FCC"],["radioactive","Radioaktive"]]
          .map(([value,label])=>`<button data-periodic-quick="${value}" aria-pressed="${quick===value}" class="${quick===value?"active":""}">${label}</button>`).join("")}
      </div>
      <div class="periodic-selects">
        ${select("periodic-category","Kategori",category,categories(elements).map(value=>[value,categoryName(value)]))}
        ${select("periodic-material","Materialtype",material,uniqueValues(elements,"material_tag").map(value=>[value,MATERIAL_NAMES[value]||value]))}
        ${select("periodic-period","Periode",period,numbers("period"))}
        ${select("periodic-group","Gruppe",group,numbers("group"))}
        ${select("periodic-phase","Fase ved romtemperatur",phase,["solid","liquid","gas","unknown"].map(value=>[value,PHASE_NAMES[value]]))}
        ${select("periodic-crystal","Krystallstruktur",crystal,uniqueValues(elements,"crystal_structure").map(value=>[value,CRYSTAL_NAMES[value]||value]))}
      </div>
    </details>
    <div class="periodic-meta">
      <p><strong>${filtered.length}</strong> av ${elements.length} grunnstoffer · ${PROPERTY_NAMES[property]}${unit?` i ${esc(unit)}`:""}</p>
      <button id="periodic-reset" type="button">Nullstill</button>
    </div>
    <section class="periodic-table-wrap" aria-label="Periodesystemet"><div class="periodic-table">${cells}${selected?detailHTML(selected,temperature):""}</div></section>
    <ul class="periodic-legend" aria-label="Fargeforklaring">${legend}</ul>
    <p class="periodic-phases">Symbolfargen viser fasen ved ${temperature} K: <span class="phase-solid">fast stoff</span>, <span class="phase-liquid">væske</span>, <span class="phase-gas">gass</span>, <span class="phase-unknown">ukjent</span>.</p>
  </main>`;
}
