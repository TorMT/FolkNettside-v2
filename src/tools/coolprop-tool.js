import {
  DEFAULT_FLUIDS,DEFAULT_UNITS,INPUTS,OUTPUTS,PROCESS_TYPES,TABLE4_PRESETS,
  computeBatch,computeCourseReferenceTable,computeProcess,computeState,computeTable4,convertCoolPropDraftUnits,courseCalibrationSummary,courseTableConfig,FLUID_NAMES,courseTableDefaultRows,courseTableLabel,processTargetOptions,
  rowsToCSV,rowsToJSON,saturationWarning,tableReferenceProfile,unitLabel
} from "./coolprop-core.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {getCoolProp} from "../vendor/coolprop-runtime.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {mountCoolPropDiagram} from "./coolprop-diagram-view.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";
import {COOLPROP_HELP,searchCoolPropHelp} from "./coolprop-help.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7";

function esc(value){
  return String(value??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
}

function inputOptions(current){
  return Object.entries(INPUTS).map(([key,meta])=>
    `<option value="${key}" ${key===current?"selected":""}>${meta.label} (${key})</option>`
  ).join("");
}

const OPTION_NAMES={C:"°C",Jkg:"J/kg",kJkg:"kJ/kg",JkgK:"J/(kg·K)",kJkgK:"kJ/(kg·K)",multi:"Velg egenskaper selv",table4:"Tabell 4: ideell og reell gass"};

function selectOptions(values,current){
  return values.map(value=>`<option value="${value}" ${String(value)===String(current)?"selected":""}>${OPTION_NAMES[value]||value}</option>`).join("");
}

function formatValue(value){
  if(value===null||value===undefined||!Number.isFinite(Number(value)))return "–";
  const number=Number(value),abs=Math.abs(number);
  if(abs!==0&&(abs<1e-3||abs>=1e6))return number.toExponential(5);
  return number.toFixed(5).replace(/\.?0+$/,"");
}

function normalizedState(state={}){
  return {
    tab:state.tab||"single",
    fluid:state.fluid||"Air",
    units:{...DEFAULT_UNITS,...(state.units||{})},
    bookBasis:Boolean(state.bookBasis),
    single:{
      input1:state.single?.input1||state.input1||"P",
      value1:state.single?.value1??state.value1??1,
      input2:state.single?.input2||state.input2||"T",
      value2:state.single?.value2??state.value2??25
    },
    batch:{
      mode:state.batch?.mode||"multi",
      format:state.batch?.format||"TP",
      rows:state.batch?.rows??"25,1\n100,5\n200,10",
      outputs:state.batch?.outputs||["H","S","Phase"]
    },
    process:{
      start:state.process?.start||{input1:"P",value1:1,input2:"T",value2:25,description:"Punkt 1"},
      steps:state.process?.steps||[]
    },
    explore:{
      input1:state.explore?.input1||"T",
      value1:state.explore?.value1??25,
      input2:state.explore?.input2||"P",
      value2:state.explore?.value2??1
    },
    reference:{
      tableId:state.reference?.tableId||"",
      rows:state.reference?.rows??""
    },
    diagram:{
      visible:Boolean(state.diagram?.visible),
      type:state.diagram?.type||"log-ph",
      isotherms:state.diagram?.isotherms!==false,
      isobars:state.diagram?.isobars!==false,
      quality:state.diagram?.quality!==false,
      source:state.diagram?.source||"",
      states:Array.isArray(state.diagram?.states)?state.diagram.states:[]
    },
    exportRows:state.exportRows||[],
    exportName:state.exportName||"coolprop-results"
  };
}

function globalSettingsHTML(s){
  const profile=tableReferenceProfile(s.fluid);
  const tableConfig=courseTableConfig(s.fluid);
  const tableLabel=courseTableLabel(s.fluid);
  const tableDetail=tableConfig?.tables?.map(table=>`${table.id} · ${table.label}`).join(" · ")||"Ingen tabell for dette stoffet";
  return `<section class="coolprop-global" aria-label="Stoff og enheter">
    <label class="coolprop-fluid-control"><span>Stoff</span><select id="cp-fluid">${DEFAULT_FLUIDS.map(name=>`<option value="${name}" ${name===s.fluid?"selected":""}>${FLUID_NAMES[name]||name}</option>`).join("")}</select></label>
    <div class="coolprop-unit-grid">
      <label><span>Trykk</span><select id="cp-pressure-unit">${selectOptions(["Pa","kPa","MPa","bar"],s.units.pressure)}</select></label>
      <label><span>Temperatur</span><select id="cp-temperature-unit">${selectOptions(["K","C"],s.units.temperature)}</select></label>
      <label><span>H og U</span><select id="cp-energy-unit">${selectOptions(["Jkg","kJkg"],s.units.energy)}</select></label>
      <label><span>S og C</span><select id="cp-entropy-unit">${selectOptions(["JkgK","kJkgK"],s.units.entropy)}</select></label>
    </div>
    <label class="coolprop-book-toggle ${profile?"":"disabled"}"><input id="cp-book-basis" type="checkbox" ${s.bookBasis&&profile?"checked":""} ${profile?"":"disabled"}><span><strong>${esc(profile?"Nullpunkt som i "+tableLabel.replace(/^.*· /,""):"Nullpunkt fra CoolProp")}</strong><small class="coolprop-table-detail">${esc(profile?"Flytter H, U og S til læreboktabellens referanse":tableConfig?.native?tableDetail:"Tabellene er ikke kalibrert mot læreboka for dette stoffet")}</small></span></label>
  </section>`;
}

function singleHTML(s){
  const x=s.single;
  return `<section class="coolprop-mode" data-mode="single" ${s.tab==="single"?"":"hidden"}>
    <div class="coolprop-input-grid">
      <label class="field"><span>Størrelse 1</span><select id="cp-single-i1">${inputOptions(x.input1)}</select></label>
      <label class="field"><span>Verdi 1</span><input id="cp-single-v1" type="number" step="any" value="${esc(x.value1)}"></label>
      <label class="field"><span>Størrelse 2</span><select id="cp-single-i2">${inputOptions(x.input2)}</select></label>
      <label class="field"><span>Verdi 2</span><input id="cp-single-v2" type="number" step="any" value="${esc(x.value2)}"></label>
    </div>
    <div class="coolprop-actions"><button class="btn primary" id="cp-single-run">Regn ut</button><button class="btn" id="cp-single-example">1 bar · 25 °C</button><button class="btn" id="cp-single-diagram">Vis diagram</button></div>
    <div id="cp-single-results" class="coolprop-results"><p class="muted">Velg to størrelser og trykk Regn ut.</p></div>
  </section>`;
}

function batchHTML(s){
  const x=s.batch;
  const outputChoices=[...OUTPUTS.map(([key])=>key),"Phase"];
  return `<section class="coolprop-mode" data-mode="batch" ${s.tab==="batch"?"":"hidden"}>
    <div class="coolprop-input-grid">
      <label class="field"><span>Type</span><select id="cp-batch-mode">${selectOptions(["multi","table4"],x.mode)}</select></label>
      <label class="field"><span>Rekkefølge i radene</span><select id="cp-batch-format">${selectOptions(x.mode==="table4"?["TP","PT"]:["TP","PT","PH","PU"],x.format)}</select></label>
      <label class="field coolprop-span-2"><span>Ett punkt per linje</span><textarea id="cp-batch-rows" rows="8">${esc(x.rows)}</textarea></label>
    </div>
    <div class="coolprop-table4-note" ${x.mode==="table4"?"":"hidden"}><strong>Tabell 4</strong><span>v ideell = R T / P · v reell = 1/ρ · avvik i % · Z</span></div>
    <div class="coolprop-output-pills" ${x.mode==="table4"?"hidden":""}>
      ${outputChoices.map(key=>`<label><input type="checkbox" data-cp-batch-output="${key}" ${x.outputs.includes(key)?"checked":""}><span>${esc(key==="Phase"?"Fase":OUTPUTS.find(([id])=>id===key)?.[1]||key)}</span></label>`).join("")}
    </div>
    <div class="coolprop-actions"><button class="btn primary" id="cp-batch-run">Regn ut</button><button class="btn" id="cp-batch-example">Eksempel</button><button class="btn" id="cp-table4-air" ${x.mode==="table4"?"":"hidden"}>Tabell 4, luft</button><button class="btn" id="cp-table4-water" ${x.mode==="table4"?"":"hidden"}>Tabell 4, vann</button><button class="btn" id="cp-batch-diagram">Vis diagram</button></div>
    <div id="cp-batch-results" class="coolprop-results"><p class="muted">Tabell 4 sammenligner spesifikt volum for ideell og reell gass.</p></div>
  </section>`;
}

function processStepHTML(step,index){
  const type=step.processType||"isobaric";
  const targets=processTargetOptions(type);
  const target=targets.includes(step.targetType)?step.targetType:targets[0];
  return `<article class="coolprop-process-step" data-process-index="${index}">
    <div class="coolprop-process-step-head"><strong>Punkt ${index+2}</strong><button class="tool-action" data-remove-process="${index}">Fjern</button></div>
    <div class="coolprop-process-grid">
      <label class="field"><span>Prosess</span><select data-process-field="processType" data-process-index="${index}">${Object.entries(PROCESS_TYPES).map(([key,value])=>`<option value="${key}" ${key===type?"selected":""}>${value.label}</option>`).join("")}</select></label>
      <label class="field"><span>Ny størrelse</span><select data-process-field="targetType" data-process-index="${index}">${targets.map(key=>`<option value="${key}" ${key===target?"selected":""}>${key}</option>`).join("")}</select></label>
      <label class="field"><span>Ny verdi</span><input type="number" step="any" data-process-field="targetValue" data-process-index="${index}" value="${esc(step.targetValue??"")}"></label>
      <label class="field"><span>Beskrivelse</span><input data-process-field="description" data-process-index="${index}" value="${esc(step.description||"")}"></label>
    </div>
  </article>`;
}

function processHTML(s){
  const start=s.process.start;
  return `<section class="coolprop-mode" data-mode="process" ${s.tab==="process"?"":"hidden"}>
    <div class="coolprop-subhead"><h2>Startpunkt</h2><span>Hvert steg holder én størrelse konstant fra punktet før.</span></div>
    <div class="coolprop-input-grid">
      <label class="field"><span>Størrelse 1</span><select id="cp-start-i1">${inputOptions(start.input1)}</select></label>
      <label class="field"><span>Verdi 1</span><input id="cp-start-v1" type="number" step="any" value="${esc(start.value1)}"></label>
      <label class="field"><span>Størrelse 2</span><select id="cp-start-i2">${inputOptions(start.input2)}</select></label>
      <label class="field"><span>Verdi 2</span><input id="cp-start-v2" type="number" step="any" value="${esc(start.value2)}"></label>
      <label class="field coolprop-span-4"><span>Beskrivelse</span><input id="cp-start-description" value="${esc(start.description||"Punkt 1")}"></label>
    </div>
    <div id="cp-process-steps">${s.process.steps.map(processStepHTML).join("")||'<p class="muted coolprop-empty">Ingen steg ennå.</p>'}</div>
    <div class="coolprop-actions"><button class="btn primary" id="cp-process-run">Regn ut</button><button class="btn" id="cp-process-add">Legg til steg</button><button class="btn" id="cp-process-example">Eksempel (Rankine)</button><button class="btn" id="cp-process-clear">Fjern alle steg</button><button class="btn" id="cp-process-diagram">Vis diagram</button></div>
    <div id="cp-process-results" class="coolprop-results"></div>
  </section>`;
}

function referenceDefaults(fluid,table,units){
  return table?courseTableDefaultRows(fluid,table.id,units):"";
}

function referenceInputHint(table,units){
  if(!table)return "";
  if(table.mode==="ideal-gas")return "En temperatur per linje · K";
  if(table.mode==="sat-T")return `En temperatur per linje · ${unitLabel("T",units)}`;
  if(table.mode==="sat-P")return `Ett trykk per linje · ${unitLabel("P",units)}`;
  return `Temperatur [${unitLabel("T",units)}], trykk [${unitLabel("P",units)}] på hver linje`;
}

function referenceTableLabels(table,units){
  const labels={
    Row:"#",
    T:`T (${unitLabel("T",units)})`,
    T_K:"T (K)",
    P:`P (${unitLabel("P",units)})`,
    v:"v (m³/kg)",vf:"v_f (m³/kg)",vg:"v_g (m³/kg)",
    U:`u (${unitLabel("U",units)})`,uf:`u_f (${unitLabel("U",units)})`,ug:`u_g (${unitLabel("U",units)})`,
    H:`h (${unitLabel("H",units)})`,hf:`h_f (${unitLabel("H",units)})`,hg:`h_g (${unitLabel("H",units)})`,
    S:`s (${unitLabel("S",units)})`,sf:`s_f (${unitLabel("S",units)})`,sg:`s_g (${unitLabel("S",units)})`,
    Cp:`c_p (${unitLabel("Cp",units)})`,Cv:`c_v (${unitLabel("Cv",units)})`,
    Phase:"Fase",Status:"Status",Error:"Feil"
  };
  if(table?.mode==="ideal-gas")labels.T_K="T (K · A-22)";
  return labels;
}

function referenceHTML(s){
  const config=courseTableConfig(s.fluid);
  if(!config?.tables?.length){
    return `<section class="coolprop-mode" data-mode="reference" ${s.tab==="reference"?"":"hidden"}>
      <p class="muted coolprop-empty">Det finnes ingen tabell for ${esc(FLUID_NAMES[s.fluid]||s.fluid)} ennå. De andre fanene virker som vanlig.</p>
    </section>`;
  }
  const selected=config.tables.some(table=>table.id===s.reference.tableId)
    ?s.reference.tableId
    :config.tables[0].id;
  const table=config.tables.find(item=>item.id===selected);
  const rows=s.reference.rows||referenceDefaults(s.fluid,table,s.units);
  const inputHint=referenceInputHint(table,s.units);
  const tableContext=table.mode==="ideal-gas"?"Referansetrykk 1 bar · temperaturen skrives alltid i K":`${unitLabel("T",s.units)} · ${unitLabel("P",s.units)} vises`;
  const native=Boolean(config.native);
  return `<section class="coolprop-mode" data-mode="reference" ${s.tab==="reference"?"":"hidden"}>
    <div class="coolprop-subhead"><h2>${native?"Egenskapstabell":"Læreboktabeller"}</h2><span>${native?"Læreboka har ingen A-tabell for dette stoffet, så tabellen bruker CoolProps egen referanse.":"Tabellen har samme oppsett som i læreboka, men regnes ut av CoolProp. Lærebokens nullpunkt brukes bare der det er kontrollert."}</span></div>
    <div class="coolprop-input-grid">
      <label class="field coolprop-span-2"><span>Tabell</span><select id="cp-reference-table">
        ${config.tables.map(item=>`<option value="${item.id}" ${item.id===selected?"selected":""}>${item.id} · ${esc(item.label)}</option>`).join("")}
      </select></label>
      <label class="field coolprop-span-2"><span>${inputHint}</span><textarea id="cp-reference-rows" rows="8">${esc(rows)}</textarea></label>
    </div>
    <div class="coolprop-table4-note"><strong>${esc(table.id)}</strong><span>${esc(table.label)} · ${esc(tableContext)}</span></div>
    <div class="coolprop-actions"><button class="btn primary" id="cp-reference-run">Lag tabell</button><button class="btn" id="cp-reference-example">Tilbakestill radene</button>
      <button class="btn" id="cp-reference-audit">Kontroller mot læreboka</button></div>
    <div id="cp-reference-audit-results" class="coolprop-results" aria-live="polite">
      <p class="muted">${tableReferenceProfile(s.fluid)?
      "Du kan sammenligne med kontrollpunkter fra læreboktabellen.":"Ingen kontrollerte H-, U- og S-verdier fra læreboka for dette stoffet. CoolProps egen referanse brukes."}</p>
    </div>
    <div id="cp-reference-results" class="coolprop-results"></div>
  </section>`;
}

function exploreHTML(s){
  const x=s.explore;
  return `<section class="coolprop-mode" data-mode="explore" ${s.tab==="explore"?"":"hidden"}>
    <div class="coolprop-input-grid">
      <label class="field"><span>Størrelse 1</span><select id="cp-explore-i1">${inputOptions(x.input1)}</select></label>
      <label class="field"><span>Verdi 1</span><input id="cp-explore-v1" type="number" step="any" value="${esc(x.value1)}"></label>
      <label class="field"><span>Størrelse 2</span><select id="cp-explore-i2">${inputOptions(x.input2)}</select></label>
      <label class="field"><span>Verdi 2</span><input id="cp-explore-v2" type="number" step="any" value="${esc(x.value2)}"></label>
    </div>
    <div class="coolprop-actions"><button class="btn primary" id="cp-explore-run">Hent alle data</button><button class="btn" id="cp-explore-example">Eksempel</button></div>
    <div id="cp-explore-results" class="coolprop-results"></div>
  </section>`;
}

export function coolPropToolHTML(state={}){
  const s=normalizedState(state);
  return `<main class="tool-page coolprop-page">
    <p class="crumbs"><a href="#/tools">Verktøy</a></p>
    <header class="tool-intro">
      <div><h1>Termodynamikk</h1><p>Stoffdata, prosesser og diagrammer med CoolProp.</p></div>
      <button class="btn coolprop-help-button" id="cp-help-open">Hjelp</button>
    </header>

    <div class="coolprop-workspace-head"><nav class="coolprop-tabs" aria-label="Beregningsmåte">
      ${[["single","Ett punkt"],["batch","Flere punkter"],["process","Prosess"],["reference","Tabeller"],["explore","Alle data"]].map(([id,label])=>`<button data-cp-tab="${id}" class="${s.tab===id?"active":""}">${label}</button>`).join("")}
    </nav></div>

    ${globalSettingsHTML(s)}

    <p class="coolprop-engine-status" id="coolprop-status" role="status"></p>

    ${singleHTML(s)}
    ${batchHTML(s)}
    ${processHTML(s)}
    ${referenceHTML(s)}
    ${exploreHTML(s)}

    <section class="coolprop-diagram-section" id="cp-diagram-section" ${s.diagram.visible?"":"hidden"}>
      <div class="coolprop-diagram-head">
        <div><h2>Diagram</h2><small id="cp-diagram-source">${esc(s.diagram.source||"Dine punkter")}</small><small id="cp-diagram-units">${esc(diagramUnitSummary(s.diagram.type))}</small></div>
        <div class="coolprop-diagram-controls">
          <select id="cp-diagram-type" aria-label="Diagramtype">
            ${[["log-ph","log P-h"],["ph","P-h"],["ts","T-s"],["pv","P-v"]].map(([value,label])=>`<option value="${value}" ${s.diagram.type===value?"selected":""}>${label}</option>`).join("")}
          </select>
          <label><input id="cp-diagram-isotherms" type="checkbox" ${s.diagram.isotherms?"checked":""}> Isotermer</label>
          <label><input id="cp-diagram-isobars" type="checkbox" ${s.diagram.isobars?"checked":""}> Isobarer</label>
          <label><input id="cp-diagram-quality" type="checkbox" ${s.diagram.quality?"checked":""}> Dampkvalitet</label>
          <button class="btn" id="cp-diagram-zoom-in" type="button" aria-label="Zoom inn i diagrammet" title="Zoom inn (+)">+</button>
          <button class="btn" id="cp-diagram-zoom-out" type="button" aria-label="Zoom ut av diagrammet" title="Zoom ut (-)">−</button>
          <button class="btn" id="cp-diagram-reset">Nullstill</button>
          <button class="btn" id="cp-diagram-png">PNG</button>
          <button class="btn" id="cp-diagram-close">Lukk</button>
        </div>
      </div>
      <div id="cp-diagram-stage" class="coolprop-diagram-stage"></div>
    </section>

    <section class="coolprop-export">
      <span>Last ned siste resultat</span>
      <div class="coolprop-export-actions"><button class="btn" id="cp-export-csv" ${s.exportRows.length?"":"disabled"}>CSV</button><button class="btn" id="cp-export-json" ${s.exportRows.length?"":"disabled"}>JSON</button></div>
    </section>

    <details class="coolprop-verification">
      <summary>Hvor nøyaktig er tallene?</summary>
      <p>Luft er kontrollert mot tabell A-22 ved 300, 400, 1000 og 1200 K. Ammoniakk er kalibrert mot tabell A-13, A-14 og A-15. Vann (A-2 til A-5) bruker CoolProps eget nullpunkt, fordi forskyvningen mot læreboka ikke er kontrollert.</p>
    </details>

    <dialog id="cp-help-dialog" class="coolprop-help-dialog">
      <div class="coolprop-help-shell">
        <header><h2>Hjelp</h2><button class="btn" id="cp-help-close">Lukk</button></header>
        <input id="cp-help-search" type="search" aria-label="Søk i hjelpen" placeholder="Søk etter enheter, metning, diagram …">
        <div class="coolprop-help-layout">
          <nav id="cp-help-nav"></nav>
          <article id="cp-help-body"></article>
        </div>
      </div>
    </dialog>
  </main>`;
}

function diagramUnitSummary(type){
  if(type==="ts")return "Akser: s i kJ/(kg·K) · T i °C";
  if(type==="pv")return "Akser: v i m³/kg · P i bar (log)";
  if(type==="ph")return "Akser: h i kJ/kg · P i bar";
  return "Akser: h i kJ/kg · P i bar (log)";
}

function numericInput(element){
  const raw=element?.value;
  return raw===""||raw===undefined?NaN:Number(raw);
}

function readUnits(root){
  return {
    pressure:root.querySelector("#cp-pressure-unit")?.value||"bar",
    temperature:root.querySelector("#cp-temperature-unit")?.value||"C",
    energy:root.querySelector("#cp-energy-unit")?.value||"kJkg",
    entropy:root.querySelector("#cp-entropy-unit")?.value||"kJkgK"
  };
}

function stateRowsForExport(state){
  const row={Fluid:state.fluid,Phase:state.phase};
  for(const [key] of OUTPUTS)row[key]=state.values[key];
  return [row];
}

function processRowsForExport(rows){
  return rows.map(row=>{
    if(row.status!=="OK")return {Step:row.step,Description:row.description,Status:"FAIL",Error:row.error};
    const out={Step:row.step,Description:row.description,Status:"OK",Phase:row.state.phase};
    for(const key of ["P","T","H","S","U","D","Q"])out[key]=row.state.values[key];
    return out;
  });
}

function batchRowsForExport(rows){
  return rows.map(row=>{
    if(row.status!=="OK")return {Row:row.index,Status:"FAIL",Error:row.error};
    return {Row:row.index,Status:"OK",...row.inputs,...row.values};
  });
}

function resultGrid(state,units){
  return `<div class="coolprop-phase"><span>Fase</span><strong>${esc(state.phase)}</strong></div>
    <div class="tool-result-grid">
      ${OUTPUTS.map(([key,label])=>`<div class="tool-result-card"><span>${esc(label)}</span><strong>${esc(key==="Q"&&Number(state.values[key])<0?"–":formatValue(state.values[key]))}</strong><small>${esc(key==="Q"&&Number(state.values[key])<0?"bare i tofaseområdet":unitLabel(key,units))}</small></div>`).join("")}
    </div>`;
}

const COLUMN_NAMES={Row:"Rad",Step:"Punkt",Description:"Beskrivelse",Phase:"Fase",Error:"Feil",Fluid:"Stoff","T input":"T inn","P input":"P inn","v ideal (m³/kg)":"v ideell (m³/kg)","v real (m³/kg)":"v reell (m³/kg)","diff %":"avvik %"};

function genericTable(rows,labels={}){
  if(!rows.length)return '<p class="muted coolprop-empty">Ingen rader.</p>';
  const keys=[...new Set(rows.flatMap(row=>Object.keys(row)))];
  return `<div class="coolprop-table-wrap" tabindex="0"><table><thead><tr>${keys.map(key=>`<th>${esc(labels[key]||COLUMN_NAMES[key]||key)}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${keys.map(key=>`<td>${esc(key==="Status"&&String(row[key]).startsWith("FAIL")?String(row[key]).replace("FAIL","Feil"):typeof row[key]==="number"?formatValue(row[key]):row[key]??"")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

function downloadText(filename,text,mime){
  const blob=new Blob([text],{type:mime});
  const url=URL.createObjectURL(blob);
  const anchor=document.createElement("a");
  anchor.href=url;
  anchor.download=filename;
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),0);
}

export function bindCoolPropTool(root,state,onState){
  let s=normalizedState(state);
  let diagramHandle=null;
  let lastEngine=null;
  const status=root.querySelector("#coolprop-status");

  const syncGlobal=()=>({
    ...s,
    fluid:root.querySelector("#cp-fluid")?.value||s.fluid,
    units:readUnits(root),
    bookBasis:Boolean(root.querySelector("#cp-book-basis")?.checked)
  });

  const save=(next,rerender=false)=>{
    s=normalizedState({...s,...next});
    onState(s,rerender);
    root.querySelector("#cp-export-csv")?.toggleAttribute("disabled",!s.exportRows.length);
    root.querySelector("#cp-export-json")?.toggleAttribute("disabled",!s.exportRows.length);
  };

  root.querySelector("#cp-fluid")?.addEventListener("change",()=>{
    const next=syncGlobal();
    if(!tableReferenceProfile(next.fluid))next.bookBasis=false;
    next.reference={tableId:"",rows:""};
    next.exportRows=[];
    next.exportName="coolprop-results";
    next.diagram={...s.diagram,visible:false,states:[],source:""};
    save(next,true);
  });

  const invalidateComputedResults=()=>{
    diagramHandle?.cleanup?.();
    diagramHandle=null;
    const section=root.querySelector("#cp-diagram-section");
    if(section)section.hidden=true;
    for(const id of ["cp-single-results","cp-batch-results","cp-process-results","cp-reference-results","cp-explore-results"]){
      const target=root.querySelector("#"+id);
      if(target)target.innerHTML='<p class="muted">Innstillingene er endret. Regn ut på nytt.</p>';
    }
    save({...syncGlobal(),exportRows:[],exportName:"coolprop-results",diagram:{...s.diagram,visible:false,states:[],source:""}},false);
  };
  for(const selector of ["#cp-pressure-unit","#cp-temperature-unit","#cp-energy-unit","#cp-entropy-unit"]){
    root.querySelector(selector)?.addEventListener("change",event=>{
      // Read unsubmitted edits from ALL tabs before rerendering. Otherwise the
      // old numeric draft acquires a new unit and changes physical meaning.
      const field=(id)=>root.querySelector("#"+id)?.value;
      const single={
        input1:field("cp-single-i1")||s.single.input1,
        value1:field("cp-single-v1")??s.single.value1,
        input2:field("cp-single-i2")||s.single.input2,
        value2:field("cp-single-v2")??s.single.value2
      };
      const explore={
        input1:field("cp-explore-i1")||s.explore.input1,
        value1:field("cp-explore-v1")??s.explore.value1,
        input2:field("cp-explore-i2")||s.explore.input2,
        value2:field("cp-explore-v2")??s.explore.value2
      };
      const batch={...s.batch,mode:field("cp-batch-mode")||s.batch.mode,
        format:field("cp-batch-format")||s.batch.format,
        rows:field("cp-batch-rows")??s.batch.rows,
        outputs:[...root.querySelectorAll("[data-cp-batch-output]:checked")]
          .map(el=>el.dataset.cpBatchOutput)};
      const reference={tableId:field("cp-reference-table")||s.reference.tableId,
        rows:field("cp-reference-rows")??s.reference.rows};
      const process={
        start:{
          input1:field("cp-start-i1")||s.process.start.input1,
          value1:field("cp-start-v1")??s.process.start.value1,
          input2:field("cp-start-i2")||s.process.start.input2,
          value2:field("cp-start-v2")??s.process.start.value2,
          description:field("cp-start-description")??s.process.start.description
        },
        steps:s.process.steps.map((step,index)=>({
          ...step,
          processType:root.querySelector(`[data-process-field="processType"][data-process-index="${index}"]`)?.value||step.processType,
          targetType:root.querySelector(`[data-process-field="targetType"][data-process-index="${index}"]`)?.value||step.targetType,
          targetValue:root.querySelector(`[data-process-field="targetValue"][data-process-index="${index}"]`)?.value??step.targetValue,
          description:root.querySelector(`[data-process-field="description"][data-process-index="${index}"]`)?.value??step.description
        }))
      };
      const changed=convertCoolPropDraftUnits(
        {...s,single,explore,batch,reference,process},readUnits(root));
      diagramHandle?.cleanup?.();diagramHandle=null;
      save({...changed,bookBasis:Boolean(root.querySelector("#cp-book-basis")?.checked),
        exportRows:[],exportName:"coolprop-results",
        diagram:{...s.diagram,visible:false,states:[],source:""}},true);
      // Return focus to the same selector after the app refreshes the values.
      const focusId=event.currentTarget.id;
      requestAnimationFrame(()=>document.getElementById(focusId)?.focus({preventScroll:true}));
    });
  }
  root.querySelector("#cp-book-basis")?.addEventListener("change",invalidateComputedResults);

  root.querySelectorAll("[data-cp-tab]").forEach(button=>button.addEventListener("click",()=>{
    save({...syncGlobal(),tab:button.dataset.cpTab},true);
  }));

  const getEngine=async()=>{
    status.textContent="Laster CoolProp …";
    const engine=await getCoolProp();
    lastEngine=engine;
    status.textContent="";
    return engine;
  };

  const diagramState=()=>({
    visible:true,
    type:root.querySelector("#cp-diagram-type")?.value||s.diagram.type||"log-ph",
    isotherms:root.querySelector("#cp-diagram-isotherms")?.checked??s.diagram.isotherms,
    isobars:root.querySelector("#cp-diagram-isobars")?.checked??s.diagram.isobars,
    quality:root.querySelector("#cp-diagram-quality")?.checked??s.diagram.quality,
    source:s.diagram.source,
    states:s.diagram.states
  });

  const mountDiagram=async(diagram=s.diagram)=>{
    if(!diagram?.states?.length)return;
    const section=root.querySelector("#cp-diagram-section");
    const stage=root.querySelector("#cp-diagram-stage");
    if(!section||!stage)return;
    section.hidden=false;
    const sourceLabel=root.querySelector("#cp-diagram-source");
    const unitLabelNode=root.querySelector("#cp-diagram-units");
    if(sourceLabel)sourceLabel.textContent=diagram.source||"Dine punkter";
    if(unitLabelNode)unitLabelNode.textContent=diagramUnitSummary(diagram.type||"log-ph");
    diagramHandle?.cleanup?.();
    const engine=lastEngine||await getEngine();
    diagramHandle=mountCoolPropDiagram(stage,{
      engine,
      fluid:root.querySelector("#cp-fluid")?.value||s.fluid,
      type:diagram.type||"log-ph",
      states:diagram.states,
      options:{
        isotherms:diagram.isotherms,
        isobars:diagram.isobars,
        quality:diagram.quality,
        bookBasis:s.bookBasis
      }
    });
  };

  const setDiagramStates=(states,source)=>{
    s=normalizedState({...s,diagram:{...s.diagram,states,source}});
    onState(s,false);
  };

  const DIAGRAM_SOURCES={single:"Ett punkt",batch:"Flere punkter",process:"Prosess"};
  const showDiagram=async(source)=>{
    if(!s.diagram.states.length){
      const target=root.querySelector("#cp-"+source+"-results");
      if(target)target.insertAdjacentHTML("afterbegin",'<div class="geometry-warning"><strong>Diagram</strong><span>Regn ut minst ett gyldig punkt først.</span></div>');
      return;
    }
    s=normalizedState({...s,diagram:{...s.diagram,...diagramState(),visible:true,source:DIAGRAM_SOURCES[source]||source}});
    onState(s,false);
    await mountDiagram(s.diagram);
  };

  const helpDialog=root.querySelector("#cp-help-dialog");
  const helpNav=root.querySelector("#cp-help-nav");
  const helpBody=root.querySelector("#cp-help-body");
  const helpSearch=root.querySelector("#cp-help-search");
  let selectedHelpId="overview";

  const renderHelp=(query="")=>{
    const topics=searchCoolPropHelp(query);
    helpNav.replaceChildren();
    for(const topic of topics){
      const button=document.createElement("button");
      button.type="button";
      button.className=topic.id===selectedHelpId?"active":"";
      const title=document.createElement("strong");
      title.textContent=topic.title;
      const description=document.createElement("small");
      description.textContent=topic.description;
      button.append(title,description);
      button.addEventListener("click",()=>{
        selectedHelpId=topic.id;
        renderHelp(helpSearch.value);
      });
      helpNav.append(button);
    }
    const selected=topics.find(topic=>topic.id===selectedHelpId)||topics[0]||null;
    helpBody.replaceChildren();
    if(!selected){
      const empty=document.createElement("p");
      empty.className="muted";
      empty.textContent="Ingen treff.";
      helpBody.append(empty);
      return;
    }
    selectedHelpId=selected.id;
    [...helpNav.children].forEach(button=>button.classList.toggle("active",button.querySelector("strong")?.textContent===selected.title));
    const h=document.createElement("h3");h.textContent=selected.title;
    const p=document.createElement("p");p.textContent=selected.body;
    const extra=document.createElement("div");extra.className="coolprop-help-extra";extra.textContent=selected.extra;
    helpBody.append(h,p,extra);
  };

  root.querySelector("#cp-help-open")?.addEventListener("click",()=>{
    renderHelp("");
    helpSearch.value="";
    helpDialog?.showModal();
    helpSearch?.focus();
  });
  root.querySelector("#cp-help-close")?.addEventListener("click",()=>helpDialog?.close());
  helpDialog?.addEventListener("click",event=>{if(event.target===helpDialog)helpDialog.close()});
  helpSearch?.addEventListener("input",event=>renderHelp(event.target.value));

  root.querySelector("#cp-single-example")?.addEventListener("click",()=>{
    save({...syncGlobal(),tab:"single",single:{input1:"P",value1:1,input2:"T",value2:25}},true);
  });

  root.querySelector("#cp-single-run")?.addEventListener("click",async()=>{
    const units=readUnits(root);
    const next={
      input1:root.querySelector("#cp-single-i1")?.value||"P",
      value1:numericInput(root.querySelector("#cp-single-v1")),
      input2:root.querySelector("#cp-single-i2")?.value||"T",
      value2:numericInput(root.querySelector("#cp-single-v2"))
    };
    const target=root.querySelector("#cp-single-results");
    target.innerHTML='<div class="viewer-loading">Regner …</div>';
    let warningHtml="";
    try{
      const engine=await getEngine();
      const fluid=root.querySelector("#cp-fluid").value;
      const warning=saturationWarning(engine,{fluid,...next,units});
      warningHtml=warning?`<div class="geometry-warning coolprop-saturation-warning ${warning.severity}"><strong>${warning.severity==="critical"?"Tvetydig tofaseområde":"Nær metning"}</strong><span>${esc(warning.message)} ΔT = ${warning.deltaK.toFixed(3)} K.</span></div>`:"";
      const result=computeState(engine,{fluid,...next,units,bookBasis:root.querySelector("#cp-book-basis").checked});
      target.innerHTML=warningHtml+resultGrid(result,units);
      save({...syncGlobal(),single:next,exportRows:stateRowsForExport(result),exportName:"coolprop-single"},false);
      setDiagramStates([result],"Ett punkt");
    }catch(error){
      status.textContent="";
      target.innerHTML=warningHtml+`<div class="geometry-warning"><strong>Kunne ikke regne ut</strong><span>${esc(error?.message||error)}</span></div>`;
    }
  });

  root.querySelector("#cp-batch-example")?.addEventListener("click",()=>{
    save({...syncGlobal(),tab:"batch",batch:{mode:s.batch.mode||"multi",format:"TP",rows:"25,1\n100,5\n200,10",outputs:["H","S","Phase"]}},true);
  });

  const loadTable4Preset=name=>{
    const preset=TABLE4_PRESETS[name];
    if(!preset)return;
    const global=syncGlobal();
    save({
      ...global,
      fluid:preset.fluid,
      units:{...global.units,...preset.units},
      tab:"batch",
      batch:{mode:"table4",format:preset.format,rows:preset.rows,outputs:[]}
    },true);
  };
  root.querySelector("#cp-table4-air")?.addEventListener("click",()=>loadTable4Preset("Air"));
  root.querySelector("#cp-table4-water")?.addEventListener("click",()=>loadTable4Preset("Water"));

  root.querySelector("#cp-batch-mode")?.addEventListener("change",event=>{
    const mode=event.target.value;
    const format=mode==="table4"&& !["TP","PT"].includes(s.batch.format)?"TP":s.batch.format;
    save({...syncGlobal(),tab:"batch",batch:{...s.batch,mode,format}},true);
  });

  root.querySelector("#cp-batch-run")?.addEventListener("click",async()=>{
    const batch={
      mode:root.querySelector("#cp-batch-mode")?.value||"multi",
      format:root.querySelector("#cp-batch-format")?.value||"TP",
      rows:root.querySelector("#cp-batch-rows")?.value||"",
      outputs:[...root.querySelectorAll("[data-cp-batch-output]:checked")].map(input=>input.dataset.cpBatchOutput)
    };
    const target=root.querySelector("#cp-batch-results");
    target.innerHTML='<div class="viewer-loading">Regner …</div>';
    try{
      const engine=await getEngine();
      if(batch.mode==="table4"){
        const rows=computeTable4(engine,{fluid:root.querySelector("#cp-fluid").value,format:batch.format,rows:batch.rows,units:readUnits(root)});
        const flat=rows.map((row,index)=>row.status==="OK"?{
          "#":index+1,
          Fluid:row.fluid,
          "T input":row.temperatureRaw,
          "P input":row.pressureRaw,
          "v ideal (m³/kg)":row.vIdeal,
          "v real (m³/kg)":row.vReal,
          "diff %":row.diffPercent,
          Z:row.Z,
          Status:"OK"
        }:{
          "#":index+1,
          Status:"FAIL: "+(row.error||"unknown error")
        });
        target.innerHTML=genericTable(flat);
        save({...syncGlobal(),batch,exportRows:flat,exportName:"coolprop-table4"},false);
        setDiagramStates([],"Tabell 4");
      }else{
        const rows=computeBatch(engine,{fluid:root.querySelector("#cp-fluid").value,...batch,units:readUnits(root),bookBasis:root.querySelector("#cp-book-basis").checked});
        const flat=batchRowsForExport(rows);
        target.innerHTML=genericTable(flat);
        save({...syncGlobal(),batch,exportRows:flat,exportName:"coolprop-batch"},false);
        setDiagramStates(rows.filter(row=>row.status==="OK").map(row=>row.state),"Flere punkter");
      }
    }catch(error){
      target.innerHTML=`<div class="geometry-warning"><strong>Kunne ikke regne ut</strong><span>${esc(error?.message||error)}</span></div>`;
    }
  });

  root.querySelector("#cp-reference-table")?.addEventListener("change",event=>{
    const fluid=root.querySelector("#cp-fluid")?.value||s.fluid;
    const table=courseTableConfig(fluid)?.tables?.find(item=>item.id===event.target.value);
    save({...syncGlobal(),tab:"reference",reference:{tableId:event.target.value,rows:referenceDefaults(fluid,table,readUnits(root))}},true);
  });

  root.querySelector("#cp-reference-example")?.addEventListener("click",()=>{
    const tableId=root.querySelector("#cp-reference-table")?.value||s.reference.tableId;
    const fluid=root.querySelector("#cp-fluid")?.value||s.fluid;
    const table=courseTableConfig(fluid)?.tables?.find(item=>item.id===tableId);
    save({...syncGlobal(),tab:"reference",reference:{tableId,rows:referenceDefaults(fluid,table,readUnits(root))}},true);
  });

  root.querySelector("#cp-reference-audit")?.addEventListener("click",async()=>{
    const fluid=root.querySelector("#cp-fluid")?.value||s.fluid;
    const target=root.querySelector("#cp-reference-audit-results");
    if(!target)return;
    target.innerHTML='<div class="viewer-loading">Kontrollerer …</div>';
    try{
      const engine=await getEngine();
      const audit=courseCalibrationSummary(engine,fluid);
      if(audit.status==="native-only"){
        target.innerHTML=`<div class="tool-result-card"><span>CoolProps egen referanse</span>
          <strong>Ikke kontrollert mot læreboka</strong><p>${esc(audit.note)}</p></div>`;
      }else{
        const rows=audit.rows.map(item=>({
          T_K:item.T,P_Pa:item.P,
          dH_kJkg:item.dH==null?null:Math.round(item.dH/10)/100,
          dU_kJkg:item.dU==null?null:Math.round(item.dU/10)/100,
          dS_kJkgK:item.dS==null?null:Math.round(item.dS/10)/100,
          Status:{"WITHIN TOLERANCE":"Innenfor toleranse",REVIEW:"Må sjekkes",FAIL:"Feil"}[item.status]||item.status
        }));
        target.innerHTML=`<div class="tool-result-card"><span>${esc(audit.profileLabel)}</span>
          <strong>${audit.status==="within-tolerance"?"Kontrollpunktene er innenfor toleransen":"Noen kontrollpunkter må sjekkes"}</strong>
          <p>Avvik fra verdiene i læreboktabellen. Toleranse: ±${audit.energyTolerance/1000} kJ/kg (H og U)
          og ±${audit.entropyTolerance/1000} kJ/(kg·K) (S). At ett punkt stemmer, betyr ikke at hele tabellen gjør det.</p></div>`+
          genericTable(rows,{T_K:"T (K)",P_Pa:"P (Pa)",dH_kJkg:"ΔH (kJ/kg)",dU_kJkg:"ΔU (kJ/kg)",dS_kJkgK:"ΔS (kJ/(kg·K))"});
      }
    }catch(error){
      target.innerHTML=`<div class="geometry-warning"><strong>Kontrollen feilet</strong>
        <span>${esc(error?.message||error)}</span></div>`;
    }
  });
  root.querySelector("#cp-reference-run")?.addEventListener("click",async()=>{
    const fluid=root.querySelector("#cp-fluid")?.value||s.fluid;
    const reference={
      tableId:root.querySelector("#cp-reference-table")?.value||"",
      rows:root.querySelector("#cp-reference-rows")?.value||""
    };
    const target=root.querySelector("#cp-reference-results");
    if(!target)return;
    target.innerHTML='<div class="viewer-loading">Lager tabell …</div>';
    try{
      const engine=await getEngine();
      const rows=computeCourseReferenceTable(engine,{
        fluid,
        tableId:reference.tableId,
        rows:reference.rows,
        units:readUnits(root),
        bookBasis:Boolean(root.querySelector("#cp-book-basis")?.checked)
      });
      const table=courseTableConfig(fluid)?.tables?.find(item=>item.id===reference.tableId);
      target.innerHTML=genericTable(rows,referenceTableLabels(table,readUnits(root)));
      save({...syncGlobal(),reference,exportRows:rows,exportName:`coolprop-${fluid.toLowerCase()}-${reference.tableId.toLowerCase()}`},false);
      setDiagramStates([],`Tabell ${reference.tableId}`);
    }catch(error){
      target.innerHTML=`<div class="geometry-warning"><strong>Kunne ikke lage tabellen</strong><span>${esc(error?.message||error)}</span></div>`;
    }
  });

  const readProcess=()=>({
    start:{
      input1:root.querySelector("#cp-start-i1")?.value||"P",
      value1:numericInput(root.querySelector("#cp-start-v1")),
      input2:root.querySelector("#cp-start-i2")?.value||"T",
      value2:numericInput(root.querySelector("#cp-start-v2")),
      description:root.querySelector("#cp-start-description")?.value||"Punkt 1"
    },
    steps:s.process.steps.map((step,index)=>({
      ...step,
      processType:root.querySelector(`[data-process-field="processType"][data-process-index="${index}"]`)?.value||step.processType,
      targetType:root.querySelector(`[data-process-field="targetType"][data-process-index="${index}"]`)?.value||step.targetType,
      targetValue:numericInput(root.querySelector(`[data-process-field="targetValue"][data-process-index="${index}"]`)),
      description:root.querySelector(`[data-process-field="description"][data-process-index="${index}"]`)?.value||""
    }))
  });

  root.querySelector("#cp-process-add")?.addEventListener("click",()=>{
    const process=readProcess();
    process.steps.push({processType:"isobaric",targetType:"T",targetValue:"",description:""});
    save({...syncGlobal(),tab:"process",process},true);
  });

  root.querySelectorAll("[data-remove-process]").forEach(button=>button.addEventListener("click",()=>{
    const process=readProcess();
    process.steps.splice(Number(button.dataset.removeProcess),1);
    save({...syncGlobal(),tab:"process",process},true);
  }));

  root.querySelectorAll('[data-process-field="processType"]').forEach(select=>select.addEventListener("change",()=>{
    const process=readProcess();
    const index=Number(select.dataset.processIndex);
    process.steps[index].processType=select.value;
    process.steps[index].targetType=processTargetOptions(select.value)[0]||"P";
    save({...syncGlobal(),tab:"process",process},true);
  }));

  root.querySelector("#cp-process-clear")?.addEventListener("click",()=>{
    save({...syncGlobal(),tab:"process",process:{...s.process,steps:[]}},true);
  });

  root.querySelector("#cp-process-example")?.addEventListener("click",()=>{
    save({...syncGlobal(),tab:"process",process:{
      start:{input1:"P",value1:1,input2:"T",value2:25,description:"Punkt 1"},
      steps:[
        {processType:"isobaric",targetType:"T",targetValue:100,description:"Oppvarming ved konstant trykk"},
        {processType:"isentropic",targetType:"P",targetValue:5,description:"Isentrop trykkendring"},
        {processType:"isenthalpic",targetType:"P",targetValue:1,description:"Struping"}
      ]
    }},true);
  });

  root.querySelector("#cp-process-run")?.addEventListener("click",async()=>{
    const process=readProcess();
    const target=root.querySelector("#cp-process-results");
    target.innerHTML='<div class="viewer-loading">Regner …</div>';
    try{
      const engine=await getEngine();
      const rows=computeProcess(engine,{fluid:root.querySelector("#cp-fluid").value,...process,units:readUnits(root),bookBasis:root.querySelector("#cp-book-basis").checked});
      const flat=processRowsForExport(rows);
      target.innerHTML=genericTable(flat);
      save({...syncGlobal(),process,exportRows:flat,exportName:"coolprop-process"},false);
      setDiagramStates(rows.filter(row=>row.status==="OK").map(row=>row.state),"Prosess");
    }catch(error){
      target.innerHTML=`<div class="geometry-warning"><strong>Kunne ikke regne ut prosessen</strong><span>${esc(error?.message||error)}</span></div>`;
    }
  });

  root.querySelector("#cp-explore-example")?.addEventListener("click",()=>{
    save({...syncGlobal(),tab:"explore",explore:{input1:"T",value1:25,input2:"P",value2:1}},true);
  });

  root.querySelector("#cp-explore-run")?.addEventListener("click",async()=>{
    const explore={
      input1:root.querySelector("#cp-explore-i1")?.value||"T",
      value1:numericInput(root.querySelector("#cp-explore-v1")),
      input2:root.querySelector("#cp-explore-i2")?.value||"P",
      value2:numericInput(root.querySelector("#cp-explore-v2"))
    };
    const target=root.querySelector("#cp-explore-results");
    target.innerHTML='<div class="viewer-loading">Henter data …</div>';
    try{
      const engine=await getEngine();
      const result=computeState(engine,{fluid:root.querySelector("#cp-fluid").value,...explore,units:readUnits(root),bookBasis:root.querySelector("#cp-book-basis").checked});
      target.innerHTML=resultGrid(result,readUnits(root));
      save({...syncGlobal(),explore,exportRows:stateRowsForExport(result),exportName:"coolprop-all-data"},false);
    }catch(error){
      target.innerHTML=`<div class="geometry-warning"><strong>Kunne ikke hente data</strong><span>${esc(error?.message||error)}</span></div>`;
    }
  });

  root.querySelector("#cp-single-diagram")?.addEventListener("click",()=>showDiagram("single"));
  root.querySelector("#cp-batch-diagram")?.addEventListener("click",()=>showDiagram("batch"));
  root.querySelector("#cp-process-diagram")?.addEventListener("click",()=>showDiagram("process"));

  for(const selector of ["#cp-diagram-type","#cp-diagram-isotherms","#cp-diagram-isobars","#cp-diagram-quality"]){
    root.querySelector(selector)?.addEventListener("change",async()=>{
      if(!s.diagram.states.length)return;
      s=normalizedState({...s,diagram:{...s.diagram,...diagramState(),visible:true}});
      onState(s,false);
      await mountDiagram(s.diagram);
    });
  }
  root.querySelector("#cp-diagram-zoom-in")?.addEventListener("click",()=>diagramHandle?.zoom?.(.8));
  root.querySelector("#cp-diagram-zoom-out")?.addEventListener("click",()=>diagramHandle?.zoom?.(1.25));
  root.querySelector("#cp-diagram-reset")?.addEventListener("click",()=>diagramHandle?.reset?.());
  root.querySelector("#cp-diagram-png")?.addEventListener("click",()=>diagramHandle?.downloadPNG?.("coolprop-"+(s.diagram.type||"diagram")+".png"));
  root.querySelector("#cp-diagram-close")?.addEventListener("click",()=>{
    const section=root.querySelector("#cp-diagram-section");
    if(section)section.hidden=true;
    diagramHandle?.cleanup?.();
    diagramHandle=null;
    s=normalizedState({...s,diagram:{...s.diagram,visible:false}});
    onState(s,false);
  });

  if(s.diagram.visible&&s.diagram.states.length){
    mountDiagram(s.diagram).catch(error=>{
      const stage=root.querySelector("#cp-diagram-stage");
      if(stage)stage.textContent="Kunne ikke tegne diagrammet: "+String(error?.message||error);
    });
  }

  root.querySelector("#cp-export-csv")?.addEventListener("click",()=>{
    if(s.exportRows.length)downloadText((s.exportName||"coolprop-results")+".csv",rowsToCSV(s.exportRows),"text/csv;charset=utf-8");
  });
  root.querySelector("#cp-export-json")?.addEventListener("click",()=>{
    if(s.exportRows.length)downloadText((s.exportName||"coolprop-results")+".json",rowsToJSON(s.exportRows),"application/json;charset=utf-8");
  });

  return {cleanup(){diagramHandle?.cleanup?.();diagramHandle=null}};
}
