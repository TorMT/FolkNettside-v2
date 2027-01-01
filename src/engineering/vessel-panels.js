// Panels for a vessel that comes with its own calculation hull and ship data (today: Gunnerus).
// Everything that is specific to the ship is read from the model config; nothing is typed in here.
import {hullForm} from "../hydro/hull-form.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {holtropMennen} from "../resistance/holtrop.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";
import {ittc1957,KNOT_TO_MPS} from "../resistance/ittc1957.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d";

const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
export const no=(value,digits=1)=>Number.isFinite(value)?value.toFixed(digits).replace(".",","):"—";
/** What a value is: read from the data set, calculated here, or assumed. */
const origin=text=>`<small class="vessel-origin">${text}</small>`;
const readout=(label,value,from)=>`<div class="readout"><span>${label}${from?" "+origin(from):""}</span><strong>${value}</strong></div>`;

export function hullGeometry(documentModel){
  const hull=documentModel.components.find(component=>component.metadata?.hydro===true&&component.geometry);
  if(!hull)throw new Error("Beregningsskroget mangler");
  return hull.geometry;
}

/** The one line about where the data comes from, and whether the full ship has arrived. */
export function vesselNoteHTML(vessel,state){
  const status=state==="loading"?"Henter hele skipet. Her vises skroget, og beregningene virker allerede."
    :state==="failed"?"Kunne ikke hente hele skipet. Beregningene bruker skroget og virker likevel.":"";
  return `${status?`<p class="vessel-status" role="status">${status}</p>`:""}
    <p class="vessel-credit">${esc(vessel.credit)}</p>`;
}

export function hydroCasesHTML(config,activeId){
  const active=config.cases.find(item=>item.id===activeId);
  return `<section class="vessel-cases">
    <h3>Lasttilstand</h3>
    <div class="vessel-case-buttons" role="group" aria-label="Lasttilstand">${config.cases.map(item=>
      `<button type="button" class="btn" data-vessel-case="${esc(item.id)}" aria-pressed="${item.id===activeId}">${esc(item.label)}</button>`).join("")}</div>
    ${active?`${readout("Masse",no(active.massTonnes)+" t",active.id==="light"?"fra datasettet":"delvis antatt")}
      ${readout("Tyngdepunkt x / y / z",active.cg.map(v=>no(v,2)).join(" / ")+" m",active.id==="light"?"fra datasettet":"antatt")}
      <p class="muted hydro-note">${esc(active.basis)}</p>`
      :`<p class="muted hydro-note">Egne tall i feltene under. Trykk på en tilstand for å gå tilbake.</p>`}
  </section>`;
}

/** Piecewise constant t/m along the ship from the weight groups, spread over the assumed extent of each. */
export function weightStationsText(vessel,{xMin,xMax}){
  const {groups,deadweight}=vessel.weights;
  const loads=[...groups.map(([,mass,,aft,forward])=>({mass,aft,forward})),
    {mass:deadweight.massTonnes,aft:deadweight.aft,forward:deadweight.forward}]
    .map(load=>({...load,aft:Math.max(load.aft,xMin),forward:Math.min(load.forward,xMax)}));
  const cuts=[...new Set([xMin,xMax,...loads.flatMap(load=>[load.aft,load.forward])])].sort((a,b)=>a-b);
  return cuts.slice(1).map((x1,index)=>{
    const x0=cuts[index],middle=(x0+x1)/2;
    const perMetre=loads.filter(load=>middle>load.aft&&middle<load.forward)
      .reduce((sum,load)=>sum+load.mass/(load.forward-load.aft),0);
    return `${x0},${x1},${perMetre.toFixed(7)}`;
  }).join("\n");
}

/** Fills the hull girder panel. E is for steel; I and the fibre distance are left to the visitor. */
export function vesselGirderForm(model,bounds,form){
  const loaded=model.hydro.cases.find(item=>item.id==="loaded");
  return {...form,hullMassTonnes:String(loaded.massTonnes),cg:[...loaded.cg],
    massProfileText:weightStationsText(model.vessel,{xMin:bounds.min[0],xMax:bounds.max[0]}),
    loadingMode:"pressure-gravity",supportModel:"floating-equilibrium",
    pressureDraft:loaded.draft,pressureSections:24,segments:30,axisConfirmed:true};
}

export function weightTableHTML(vessel){
  const {groups,deadweight,source}=vessel.weights;
  const row=(name,mass,lcg,extent,from)=>`<tr><th scope="row">${esc(name)}</th><td>${no(mass)}</td><td>${no(lcg,1)}</td><td>${no(extent[0],0)} til ${no(extent[1],0)}</td><td>${from}</td></tr>`;
  return `<p class="vessel-caption">Vektene langs skipet. Masse og tyngdepunkt for lettskipet er fra ${esc(source.charAt(0).toLowerCase()+source.slice(1))}. Utstrekningen er antatt.</p><div class="vessel-table"><table>
    <thead><tr><th scope="col">Gruppe</th><th scope="col">Masse t</th><th scope="col">x m</th><th scope="col">Fordelt over x m</th><th scope="col">Tallet er</th></tr></thead>
    <tbody>${groups.map(([name,mass,lcg,aft,forward])=>row(name,mass,lcg,[aft,forward],"fra datasettet")).join("")}
    ${row("Dødvekt",deadweight.massTonnes,deadweight.lcg,[deadweight.aft,deadweight.forward],"antatt plassering")}</tbody></table></div>`;
}

/** Resistance of the calculation hull at one draught. Forces in kN, power in kW. */
export function vesselResistance(geometry,{draft,speedsKnots,density=1025,fpX}){
  const form=hullForm(geometry,draft,{fpX});
  const rows=speedsKnots.map(knots=>{
    const speed=knots*KNOT_TO_MPS;
    const friction=ittc1957({length:form.length,wettedSurface:form.wettedSurface,speed,density,kinematicViscosity:1.18831e-6});
    const full=holtropMennen({length:form.length,breadth:form.breadth,draft,volume:form.volume,lcb:form.lcbPercent,
      midshipCoefficient:form.midshipCoefficient,waterplaneCoefficient:form.waterplaneCoefficient,
      prismaticCoefficient:form.prismaticCoefficient,wettedSurface:form.wettedSurface,speed,
      transomArea:form.transomArea,bulbArea:form.bulbArea,bulbHeight:form.bulbHeight,density});
    return {knots,froude:full.froude,frictionKn:friction.frictionResistance/1000,
      frictionPowerKw:friction.effectivePower/1000,totalKn:full.total/1000,powerKw:full.effectivePower/1000};
  });
  return {form,rows};
}

/** A line chart whose labels are ordinary text, so they stay readable on a phone. */
function chartHTML({title,unit,lines,marker,xLabel,digits=0}){
  const points=lines.flatMap(line=>line.points);
  const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0]));
  const low=Math.min(0,...points.map(p=>p[1])),high=Math.max(0,...points.map(p=>p[1]));
  const x=v=>(v-minX)/Math.max(maxX-minX,1e-9)*600;
  const y=v=>196-(v-low)/Math.max(high-low,1e-9)*192;
  return `<figure class="vessel-chart">
    <figcaption>${title}</figcaption>
    <div class="vessel-chart-range"><span>høyest ${no(high,digits)} ${unit}</span>${low<0?`<span>lavest ${no(low,digits)} ${unit}</span>`:""}</div>
    <svg viewBox="0 0 600 200" preserveAspectRatio="none" role="img" aria-label="${esc(title)}">
      <path d="M0 ${y(0).toFixed(1)}H600" stroke="var(--line-strong)" fill="none" vector-effect="non-scaling-stroke"/>
      ${marker===undefined?"":`<path d="M${x(marker).toFixed(1)} 0V200" stroke="var(--line-strong)" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/>`}
      ${lines.map(line=>`<polyline points="${line.points.map(p=>x(p[0]).toFixed(1)+","+y(p[1]).toFixed(1)).join(" ")}" fill="none" stroke="${line.dashed?"var(--ink-3)":"var(--accent)"}" stroke-width="2.5"${line.dashed?' stroke-dasharray="6 5"':""} vector-effect="non-scaling-stroke"/>`).join("")}
    </svg>
    <div class="vessel-chart-range"><span>${xLabel(minX)}</span><span>${xLabel(maxX)}</span></div>
  </figure>`;
}

/** Still-water shear force and bending moment from a solved girder. */
export function girderActionsHTML(girder){
  const chart=(title,key,unit)=>chartHTML({title,unit,xLabel:v=>"x = "+no(v,1)+" m",
    lines:[{points:girder.field.map(p=>[p.x,p[key]/1000])}]});
  return chart("Skjærkraft langs skipet","shearN","kN")+chart("Bøyemoment langs skipet","momentNm","kN·m");
}

export function vesselResistanceHTML(model,geometry,{draft,speedKnots}){
  const settings=model.vessel.resistance,density=model.hydro.density;
  const speeds=[...new Set([...settings.speedsKnots,speedKnots])].filter(v=>v>0).sort((a,b)=>a-b);
  const {form,rows}=vesselResistance(geometry,{draft,speedsKnots:speeds,density,fpX:model.vessel.hull.fpX});
  const now=rows.find(row=>row.knots===speedKnots)||rows.at(-1);
  return {form,rows,now,
    inspector:`<h3>Motstand</h3>
      <label class="field"><span>Fart</span><div><input id="vessel-speed" type="number" min="1" max="13" step="0.1" value="${speedKnots}"><span> kn</span></div></label>
      <label class="field"><span>Dypgang</span><div><input id="vessel-draft" type="number" min="1.8" max="3.6" step="0.05" value="${draft}"><span> m</span></div></label>
      ${readout("Lengde i vannlinjen",no(form.length,2)+" m","beregnet")}
      ${readout("Bredde",no(form.breadth,2)+" m","beregnet")}
      ${readout("Våt flate med skeg",no(form.wettedSurface,0)+" m²","beregnet")}
      ${readout("Deplasement",no(form.volume*density/1000,0)+" t","beregnet")}
      ${readout("Blokkoeffisient",no(form.blockCoefficient,3),"beregnet")}
      ${readout("Akterspeil under vann",no(form.transomArea,1)+" m²","beregnet")}
      ${readout("Bulb, tverrsnitt",no(form.bulbArea,2)+" m²","beregnet")}
      ${readout("Vann","1025 kg/m³, 15 °C","antatt")}`,
    summary:`<strong>Ved ${no(now.knots)} kn</strong>
      ${readout("Friksjon, ITTC-57",no(now.frictionKn)+" kN")}
      ${readout("Totalt, Holtrop-Mennen",no(now.totalKn)+" kN")}
      ${readout("Slepeeffekt",no(now.powerKw,0)+" kW")}
      ${readout("Froudetall",no(now.froude,3))}`,
    results:`<div class="vessel-results">
      ${chartHTML({title:"Slepeeffekt mot fart. Heltrukket: Holtrop-Mennen. Stiplet: bare friksjon.",unit:"kW",marker:now.knots,
        xLabel:v=>no(v,1)+" kn",lines:[{points:rows.map(row=>[row.knots,row.powerKw])},{dashed:true,points:rows.map(row=>[row.knots,row.frictionPowerKw])}]})}
      <div class="vessel-table"><table>
        <thead><tr><th scope="col">Fart kn</th><th scope="col">Fn</th><th scope="col">Friksjon kN</th><th scope="col">Totalt kN</th><th scope="col">Slepeeffekt kW</th></tr></thead>
        <tbody>${rows.map(row=>`<tr><th scope="row">${no(row.knots)}</th><td>${no(row.froude,3)}</td><td>${no(row.frictionKn)}</td><td>${no(row.totalKn)}</td><td>${no(row.powerKw,0)}</td></tr>`).join("")}</tbody>
      </table></div>
      <p class="vessel-warning">Dette er et overslag, ikke forsøk eller CFD. Holtrop-Mennen er en statistisk metode, og et så kort og bredt skip (L/B ${no(form.length/form.breadth)}) ligger i ytterkanten av det den bygger på. Regn med stor usikkerhet, særlig over 10 kn. Skegene er med i våt flate. Thrusterhusene, vind og bølger er ikke med.</p>
    </div>`
  };
}

/** Upper bound for thrust at zero speed: momentum theory for an open disk, no losses. */
export function idealBollardThrustKn(powerKw,diameterM,density=1025){
  const area=Math.PI*diameterM**2/4;
  return Math.cbrt(2*density*area*(powerKw*1000)**2)/1000;
}

export function vesselPropulsionHTML(model,geometry){
  const {thrusters,source,engines,operation}=model.vessel.propulsion;
  const density=model.hydro.density,draft=model.vessel.resistance.draft;
  const {rows}=vesselResistance(geometry,{draft,speedsKnots:operation.rows.map(row=>row[0]),density,fpX:model.vessel.hull.fpX});
  return {
    inspector:`<h3>Propulsjon</h3>
      ${thrusters.map(item=>`<section class="vessel-thruster"><h4>${esc(item.name)}</h4>
        ${readout("Merkeeffekt",item.powerKw+" kW","fra datasettet")}
        ${readout("Propelldiameter",no(item.diameterM)+" m","fra datasettet")}
        ${readout("Plassering x / y / z",item.position.map(v=>no(v)).join(" / ")+" m","lest av modellen")}
        ${readout("Skyvekraft i ro, øvre grense",no(idealBollardThrustKn(item.powerKw,item.diameterM,density),0)+" kN","beregnet")}
      </section>`).join("")}
      <p class="muted hydro-note">${esc(source)} ${esc(engines)} Den øvre grensen er ideell propellteori uten tap. Virkelig skyvekraft er lavere.</p>`,
    summary:`<strong>Thrustere</strong>
      ${readout("Akter","2 × 500 kW")}${readout("Baug","1 × 200 kW")}${readout("Aggregater","3 × 450 kW")}`,
    results:`<div class="vessel-results">
      <p class="vessel-caption">Beregnet slepeeffekt mot målt motorlast. ${esc(operation.source)}.</p>
      <div class="vessel-table"><table>
        <thead><tr><th scope="col">Fart kn</th><th scope="col">Slepeeffekt kW, beregnet</th><th scope="col">Motorlast kW, målt</th><th scope="col">Midtre halvdel kW</th><th scope="col">Minutter</th><th scope="col">Slepeeffekt delt på last uten ${operation.hotelKw} kW</th></tr></thead>
        <tbody>${operation.rows.map(([knots,median,low,high,minutes],index)=>`<tr><th scope="row">${knots}</th><td>${no(rows[index].powerKw,0)}</td><td>${median}</td><td>${low}–${high}</td><td>${minutes}</td><td>${no(rows[index].powerKw/(median-operation.hotelKw),2)}</td></tr>`).join("")}</tbody>
      </table></div>
      <p class="vessel-warning">Forholdet i siste kolonne er lavt i de fleste fartene. Med vanlige virkningsgrader ville man ventet rundt 0,5. Loggen har fart over grunn, så strøm, vind og bølger er med i målingene, og det er tap i aggregater, omformere, motorer og propeller. Beregningen kan også ligge for lavt. Tabellen er en rimelighetssjekk, ikke en kontroll av modellen. ${operation.hotelKw} kW er middellasten når skipet ligger i ro. Vi har selv gruppert minuttene etter fart.</p>
    </div>`
  };
}
