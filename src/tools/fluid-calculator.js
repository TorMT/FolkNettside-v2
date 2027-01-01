import {pageHead,stateMessage} from "../shell/page-parts.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {FLUIDS,fluidProperties} from "./fluid-properties.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

function card(label,value,unit,description){
  return `<div class="tool-result-card"><span>${label}</span><p><strong>${value}</strong> <small>${unit}</small></p><em>${description}</em></div>`;
}

export function fluidCalculatorHTML({fluid="air",temperature=20,unit="C"}={}){
  let result,error=null;
  try{result=fluidProperties(fluid,temperature,unit)}catch(e){error=String(e?.message||e)}
  const unitName={C:"°C",F:"°F",K:"K"};

  return `<main class="section tool-page fluid-page" id="main" tabindex="-1">
    ${pageHead({crumb:{route:"/tools",label:"Verktøy"},title:"Fluidegenskaper",lead:"Raske overslag av tetthet, viskositet og varmeledning.",
      actions:'<a class="btn" href="#/tools/coolprop">Nøyaktige verdier i Termodynamikk</a>'})}
    <section class="tool-inputs fluid-inputs">
      <label class="field"><span>Stoff</span><select id="fluid-id">${Object.entries(FLUIDS).map(([id,item])=>`<option value="${id}" ${id===fluid?"selected":""}>${item.name}</option>`).join("")}</select></label>
      <label class="field"><span>Temperatur</span><input id="fluid-temperature" type="number" step="0.1" value="${String(temperature).replace(/[^0-9eE.+-]/g,"")}"></label>
      <label class="field"><span>Enhet</span><select id="fluid-unit">${["C","F","K"].map(value=>`<option value="${value}" ${value===unit?"selected":""}>${unitName[value]}</option>`).join("")}</select></label>
      <button class="btn primary" id="fluid-calculate">Regn ut</button>
    </section>
    <section class="tool-results" aria-live="polite">
      ${error?stateMessage({kind:"error",title:"Kunne ikke regne ut",text:error}):""}
      ${result?`
        ${result.warnings.map(w=>`<div class="geometry-warning"><strong>Obs</strong><span>${w}</span></div>`).join("")}
        <div class="tool-result-grid">
          ${card("Tetthet",result.density.toFixed(4),"kg/m³","Masse per volum")}
          ${card("Dynamisk viskositet",(result.dynamicViscosity*1000).toPrecision(4),"mPa·s","Motstand mot skjær")}
          ${card("Kinematisk viskositet",(result.kinematicViscosity*1e6).toFixed(4),"mm²/s","μ / ρ")}
          ${card("Spesifikk varmekapasitet cp",result.cp.toFixed(2),"J/(kg·K)","Ved konstant trykk")}
          ${card("Varmeledningsevne",result.conductivity.toFixed(5),"W/(m·K)","Varmeledning")}
          ${card("Prandtls tall",result.prandtl.toFixed(4),"","Impuls mot varmediffusjon")}
          ${card("Termisk diffusivitet",(result.thermalDiffusivity*1e6).toFixed(4),"mm²/s","k / (ρ cp)")}
          ${card("Termisk utvidelse",(result.thermalExpansion*1000).toFixed(4),"×10⁻³ K⁻¹",FLUIDS[fluid]?.liquid?"Fra tetheten, −(1/ρ) dρ/dT":"1 / T (absolutt)")}
        </div>
        <p class="muted tool-source-note">${result.note}</p>
      `:""}
      <p class="muted tool-source-note">Verdiene er tilnærminger ved 1 atm. De tar ikke hensyn til andre trykk eller faseoverganger.</p>
    </section>
  </main>`;
}
